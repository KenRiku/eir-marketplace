import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as any
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const profile = await prisma.founderProfile.update({
      where: { id: params.id },
      data: { status: 'ACTIVE' },
    })

    return NextResponse.json({ profile })
  } catch (err) {
    console.error('Approve profile error:', err)
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }
}
