import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const projectSchema = z.object({
  title: z.string().min(5).max(120),
  description: z.string().min(50).max(3000),
  desiredOutcomes: z.string().max(1000).optional(),
  timelineMonths: z.number().min(1).max(24),
  budgetMin: z.number().min(0),
  budgetMax: z.number().min(0),
  sectors: z.array(z.string()),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const sectors = searchParams.getAll('sectors')
  const timeline = searchParams.get('timeline')
    ? parseInt(searchParams.get('timeline')!)
    : undefined

  const projects = await prisma.projectBrief.findMany({
    where: {
      status: 'OPEN',
      ...(sectors.length > 0 ? { sectors: { hasSome: sectors } } : {}),
      ...(timeline ? { timelineMonths: timeline } : {}),
    },
    include: {
      companyProfile: { select: { companyName: true, logoUrl: true } },
      _count: { select: { expressions: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ projects })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as any
  if (user.role !== 'CORPORATE') {
    return NextResponse.json({ error: 'Only corporate users can post projects' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const parsed = projectSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const data = parsed.data

    // Get or create company profile
    let companyProfile = await prisma.companyProfile.findUnique({
      where: { userId: user.id },
    })

    if (!companyProfile) {
      companyProfile = await prisma.companyProfile.create({
        data: { userId: user.id, companyName: session.user?.name ?? 'Unknown Company' },
      })
    }

    const project = await prisma.projectBrief.create({
      data: {
        companyProfileId: companyProfile.id,
        title: data.title,
        description: data.description,
        desiredOutcomes: data.desiredOutcomes,
        timelineMonths: data.timelineMonths,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        sectors: data.sectors,
        status: 'OPEN',
      },
    })

    return NextResponse.json({ project }, { status: 201 })
  } catch (err) {
    console.error('Create project error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
