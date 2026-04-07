import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as any
  if (user.role !== 'CORPORATE') {
    return NextResponse.json({ error: 'Only corporate users can update expressions' }, { status: 403 })
  }

  try {
    const { action } = await req.json()

    if (!['accept', 'decline'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    const expression = await prisma.expression.findUnique({
      where: { id: params.id },
      include: { projectBrief: true },
    })

    if (!expression) {
      return NextResponse.json({ error: 'Expression not found' }, { status: 404 })
    }

    // Verify the corporate user owns this project
    const companyProfile = await prisma.companyProfile.findUnique({
      where: { userId: user.id },
    })

    if (expression.projectBrief.companyProfileId !== companyProfile?.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const newStatus = action === 'accept' ? 'ACCEPTED' : 'DECLINED'

    const updatedExpression = await prisma.expression.update({
      where: { id: params.id },
      data: { status: newStatus },
    })

    // On accept: create a Placement
    let placement = null
    if (action === 'accept') {
      placement = await prisma.placement.create({
        data: {
          projectBriefId: expression.projectBriefId,
          founderProfileId: expression.founderProfileId,
          status: 'ACTIVE',
        },
      })
    }

    return NextResponse.json({ expression: updatedExpression, placement })
  } catch (err) {
    console.error('Update expression error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
