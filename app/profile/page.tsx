'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const SECTORS = [
  'Enterprise SaaS', 'AI/ML', 'Fintech', 'Healthtech', 'Deep Tech',
  'Consumer', 'Marketplace', 'Climate', 'B2B', 'Hardware', 'EdTech', 'Logistics',
]

const STAGES = ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C+', 'Growth', 'IPO/Exit']

const profileSchema = z.object({
  headline: z.string().min(10, 'Headline must be at least 10 characters').max(120),
  bio: z.string().min(50, 'Bio must be at least 50 characters').max(2000),
  sectors: z.array(z.string()).min(1, 'Select at least one sector'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  stageExperience: z.array(z.string()).min(1, 'Select at least one stage'),
  availabilityStart: z.string().optional(),
  availabilityEnd: z.string().optional(),
  rateMin: z.number().min(1000).optional(),
  rateMax: z.number().min(1000).optional(),
  linkedinUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
})

type ProfileForm = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [success, setSuccess] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [skillInput, setSkillInput] = useState('')
  const [loading, setLoading] = useState(true)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { sectors: [], skills: [], stageExperience: [] },
  })

  const selectedSectors = watch('sectors')
  const selectedStages = watch('stageExperience')
  const selectedSkills = watch('skills')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (status === 'authenticated' && (session?.user as any)?.role !== 'FOUNDER') {
      router.push('/dashboard')
    }
  }, [status, session, router])

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/profile/founder')
        if (res.ok) {
          const data = await res.json()
          if (data.profile) {
            reset({
              headline: data.profile.headline ?? '',
              bio: data.profile.bio ?? '',
              sectors: data.profile.sectors ?? [],
              skills: data.profile.skills ?? [],
              stageExperience: data.profile.stageExperience ?? [],
              availabilityStart: data.profile.availabilityStart
                ? new Date(data.profile.availabilityStart).toISOString().split('T')[0]
                : '',
              availabilityEnd: data.profile.availabilityEnd
                ? new Date(data.profile.availabilityEnd).toISOString().split('T')[0]
                : '',
              rateMin: data.profile.rateMin ?? undefined,
              rateMax: data.profile.rateMax ?? undefined,
              linkedinUrl: data.profile.linkedinUrl ?? '',
            })
          }
        }
      } finally {
        setLoading(false)
      }
    }
    if (status === 'authenticated') loadProfile()
  }, [status, reset])

  const toggleSector = (sector: string) => {
    const current = selectedSectors ?? []
    setValue(
      'sectors',
      current.includes(sector) ? current.filter((s) => s !== sector) : [...current, sector]
    )
  }

  const toggleStage = (stage: string) => {
    const current = selectedStages ?? []
    setValue(
      'stageExperience',
      current.includes(stage) ? current.filter((s) => s !== stage) : [...current, stage]
    )
  }

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (trimmed && !selectedSkills?.includes(trimmed)) {
      setValue('skills', [...(selectedSkills ?? []), trimmed])
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => {
    setValue('skills', (selectedSkills ?? []).filter((s) => s !== skill))
  }

  const onSubmit = async (data: ProfileForm) => {
    setServerError(null)
    setSuccess(false)

    const res = await fetch('/api/profile/founder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const json = await res.json()
      setServerError(json.error ?? 'Failed to save profile.')
      return
    }

    setSuccess(true)
    setTimeout(() => setSuccess(false), 4000)
  }

  if (loading || status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-sm" style={{ color: 'var(--slate)' }}>Loading...</div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>
          My Profile
        </p>
        <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--navy)' }}>
          Edit Your Founder Profile
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--slate)' }}>
          A complete profile increases your chances of being matched with great opportunities.
        </p>
      </div>

      {success && (
        <div
          className="mb-6 p-4 rounded-xl border text-sm flex items-center gap-2"
          style={{ background: 'var(--accent-pale)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          ✓ Profile saved successfully!
        </div>
      )}

      {serverError && (
        <div
          className="mb-6 p-4 rounded-xl border text-sm"
          style={{ background: 'rgb(254 242 242)', borderColor: 'rgb(252 165 165)', color: 'rgb(185 28 28)' }}
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Info */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
            Basic Information
          </h2>
          <div className="space-y-5">
            <Input
              label="Professional Headline"
              placeholder="e.g., Former CEO of Series B SaaS startup, scaled to $20M ARR"
              error={errors.headline?.message}
              {...register('headline')}
            />
            <Textarea
              label="Bio"
              placeholder="Tell companies about your founding experience, what you built, exits, and what you bring to the table as an EIR..."
              error={errors.bio?.message}
              className="min-h-[160px]"
              {...register('bio')}
            />
            <Input
              label="LinkedIn URL"
              type="url"
              placeholder="https://linkedin.com/in/yourname"
              error={errors.linkedinUrl?.message}
              {...register('linkedinUrl')}
            />
          </div>
        </section>

        {/* Sectors */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
            Sector Expertise
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--slate)' }}>
            Select all sectors where you have deep experience.
          </p>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((sector) => (
              <button
                key={sector}
                type="button"
                onClick={() => toggleSector(sector)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                  selectedSectors?.includes(sector)
                    ? 'border-[var(--accent)] bg-[var(--accent-pale)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--slate)] hover:border-[var(--border-dark)]'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
          {errors.sectors && (
            <p className="text-xs text-red-500 mt-2">{errors.sectors.message}</p>
          )}
        </section>

        {/* Skills */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
            Skills
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--slate)' }}>
            Add specific skills relevant to EIR engagements.
          </p>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
              placeholder="e.g., Product Strategy, GTM, Fundraising..."
              className="flex-1 rounded-md border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] border-[var(--border)]"
            />
            <Button type="button" variant="outline" size="md" onClick={addSkill}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedSkills?.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => removeSkill(skill)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[var(--border)] hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition-colors"
                style={{ color: 'var(--navy)' }}
              >
                {skill} <span>×</span>
              </button>
            ))}
          </div>
          {errors.skills && (
            <p className="text-xs text-red-500 mt-2">{errors.skills.message}</p>
          )}
        </section>

        {/* Stage Experience */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
            Stage Experience
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--slate)' }}>
            Which startup stages have you worked across?
          </p>
          <div className="flex flex-wrap gap-2">
            {STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => toggleStage(stage)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                  selectedStages?.includes(stage)
                    ? 'border-[var(--gold)] bg-amber-50 text-amber-700'
                    : 'border-[var(--border)] text-[var(--slate)] hover:border-[var(--border-dark)]'
                }`}
              >
                {stage}
              </button>
            ))}
          </div>
          {errors.stageExperience && (
            <p className="text-xs text-red-500 mt-2">{errors.stageExperience.message}</p>
          )}
        </section>

        {/* Availability & Rate */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
            Availability & Rate
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              label="Available From"
              type="date"
              error={errors.availabilityStart?.message}
              {...register('availabilityStart')}
            />
            <Input
              label="Available Until (optional)"
              type="date"
              error={errors.availabilityEnd?.message}
              {...register('availabilityEnd')}
            />
            <Input
              label="Monthly Rate Min ($)"
              type="number"
              placeholder="5000"
              error={errors.rateMin?.message}
              {...register('rateMin', { valueAsNumber: true })}
            />
            <Input
              label="Monthly Rate Max ($)"
              type="number"
              placeholder="25000"
              error={errors.rateMax?.message}
              {...register('rateMax', { valueAsNumber: true })}
            />
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Button type="submit" variant="accent" size="lg" loading={isSubmitting}>
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
