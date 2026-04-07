import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateSchema = z.object({
  content: z.string().min(1).max(5000),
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

  const updates = await prisma.update.findMany({
    where: { placementId: params.id },
    include: { author: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ updates })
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
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
    }

    const update = await prisma.update.create({
      data: {
        placementId: params.id,
        authorId: user.id,
        content: parsed.data.content,
      },
    })

    return NextResponse.json({ update }, { status: 201 })
  } catch (err) {
    console.error('Create update error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
