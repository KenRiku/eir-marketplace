import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const profileSchema = z.object({
  headline: z.string().min(10).max(120).optional(),
  bio: z.string().min(50).max(2000).optional(),
  sectors: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  stageExperience: z.array(z.string()).optional(),
  availabilityStart: z.string().optional(),
  availabilityEnd: z.string().optional(),
  rateMin: z.number().optional(),
  rateMax: z.number().optional(),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
})

export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as any).id

  const profile = await prisma.founderProfile.findUnique({
    where: { userId },
  })

  return NextResponse.json({ profile })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as any
  if (user.role !== 'FOUNDER') {
    return NextResponse.json({ error: 'Only founders can update profiles' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const parsed = profileSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const data = parsed.data

    const profile = await prisma.founderProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        headline: data.headline,
        bio: data.bio,
        sectors: data.sectors ?? [],
        skills: data.skills ?? [],
        stageExperience: data.stageExperience ?? [],
        availabilityStart: data.availabilityStart ? new Date(data.availabilityStart) : undefined,
        availabilityEnd: data.availabilityEnd ? new Date(data.availabilityEnd) : undefined,
        rateMin: data.rateMin,
        rateMax: data.rateMax,
        linkedinUrl: data.linkedinUrl || null,
        status: 'DRAFT',
      },
      update: {
        headline: data.headline,
        bio: data.bio,
        sectors: data.sectors ?? [],
        skills: data.skills ?? [],
        stageExperience: data.stageExperience ?? [],
        availabilityStart: data.availabilityStart ? new Date(data.availabilityStart) : null,
        availabilityEnd: data.availabilityEnd ? new Date(data.availabilityEnd) : null,
        rateMin: data.rateMin ?? null,
        rateMax: data.rateMax ?? null,
        linkedinUrl: data.linkedinUrl || null,
      },
    })

    return NextResponse.json({ profile })
  } catch (err) {
    console.error('Profile save error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
