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
  if (user.role !== 'FOUNDER') {
    return NextResponse.json({ error: 'Only founders can express interest' }, { status: 403 })
  }

  try {
    const { message } = await req.json()

    // Ensure founder has a profile
    const founderProfile = await prisma.founderProfile.findUnique({
      where: { userId: user.id },
    })

    if (!founderProfile) {
      return NextResponse.json(
        { error: 'You must complete your founder profile before expressing interest.' },
        { status: 400 }
      )
    }

    // Check the project exists and is open
    const project = await prisma.projectBrief.findUnique({
      where: { id: params.id },
    })

    if (!project || project.status !== 'OPEN') {
      return NextResponse.json({ error: 'Project not found or not accepting expressions.' }, { status: 404 })
    }

    // Prevent duplicate expressions
    const existing = await prisma.expression.findUnique({
      where: {
        founderProfileId_projectBriefId: {
          founderProfileId: founderProfile.id,
          projectBriefId: params.id,
        },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'You have already expressed interest in this project.' },
        { status: 409 }
      )
    }

    const expression = await prisma.expression.create({
      data: {
        founderProfileId: founderProfile.id,
        projectBriefId: params.id,
        message: message || null,
        status: 'PENDING',
      },
    })

    return NextResponse.json({ expression }, { status: 201 })
  } catch (err) {
    console.error('Express interest error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
