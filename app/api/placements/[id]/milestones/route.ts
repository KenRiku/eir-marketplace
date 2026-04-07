import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const milestoneSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  dueDate: z.string().optional(),
})

async function hasPlacementAccess(placementId: string, userId: string, role: string) {
  const placement = await prisma.placement.findUnique({
    where: { id: placementId },
    include: {
      projectBrief: { include: { companyProfile: true } },
      founderProfile: true,
    },
  })

  if (!placement) return false
  if (role === 'ADMIN') return true
  if (role === 'FOUNDER' && placement.founderProfile.userId === userId) return true
  if (role === 'CORPORATE') {
    const companyProfile = await prisma.companyProfile.findUnique({ where: { userId } })
    return companyProfile?.id === placement.projectBrief.companyProfileId
  }
  return false
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const hasAccess = await hasPlacementAccess(params.id, user.id, user.role)
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const milestones = await prisma.milestone.findMany({
    where: { placementId: params.id },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json({ milestones })
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const hasAccess = await hasPlacementAccess(params.id, user.id, user.role)
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const parsed = milestoneSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
    }

    const milestone = await prisma.milestone.create({
      data: {
        placementId: params.id,
        title: parsed.data.title,
        description: parsed.data.description,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      },
    })

    return NextResponse.json({ milestone }, { status: 201 })
  } catch (err) {
    console.error('Create milestone error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
