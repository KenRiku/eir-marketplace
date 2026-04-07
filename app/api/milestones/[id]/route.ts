import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  dueDate: z.string().optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any

  const milestone = await prisma.milestone.findUnique({
    where: { id: params.id },
    include: {
      placement: {
        include: {
          projectBrief: { include: { companyProfile: true } },
          founderProfile: true,
        },
      },
    },
  })

  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Access check
  const placement = milestone.placement
  let hasAccess = false

  if (user.role === 'ADMIN') hasAccess = true
  if (user.role === 'FOUNDER' && placement.founderProfile.userId === user.id) hasAccess = true
  if (user.role === 'CORPORATE') {
    const companyProfile = await prisma.companyProfile.findUnique({ where: { userId: user.id } })
    hasAccess = companyProfile?.id === placement.projectBrief.companyProfileId
  }

  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
    }

    const updated = await prisma.milestone.update({
      where: { id: params.id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.title ? { title: parsed.data.title } : {}),
        ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
        ...(parsed.data.dueDate ? { dueDate: new Date(parsed.data.dueDate) } : {}),
      },
    })

    return NextResponse.json({ milestone: updated })
  } catch (err) {
    console.error('Update milestone error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
