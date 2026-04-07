import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as any
  if (user.role !== 'CORPORATE') {
    return NextResponse.json({ error: 'Only corporate users can view expressions' }, { status: 403 })
  }

  // Verify ownership
  const companyProfile = await prisma.companyProfile.findUnique({
    where: { userId: user.id },
  })

  const project = await prisma.projectBrief.findUnique({
    where: { id: params.id },
  })

  if (!project || project.companyProfileId !== companyProfile?.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const expressions = await prisma.expression.findMany({
    where: { projectBriefId: params.id },
    include: {
      founderProfile: {
        include: { user: { select: { name: true, email: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ expressions })
}
