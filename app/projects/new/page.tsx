'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'

const SECTORS = [
  'Enterprise SaaS', 'AI/ML', 'Fintech', 'Healthtech', 'Deep Tech',
  'Consumer', 'Marketplace', 'Climate', 'B2B', 'Hardware', 'EdTech', 'Logistics',
]

const projectSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(120),
  description: z.string().min(50, 'Description must be at least 50 characters').max(3000),
  desiredOutcomes: z.string().max(1000).optional(),
  timelineMonths: z.number().min(1).max(24),
  budgetMin: z.number().min(1000, 'Minimum budget is $1,000'),
  budgetMax: z.number().min(1000, 'Minimum budget is $1,000'),
  sectors: z.array(z.string()).min(1, 'Select at least one sector'),
})

type ProjectForm = z.infer<typeof projectSchema>

export default function NewProjectPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: { sectors: [], timelineMonths: 6, budgetMin: 5000, budgetMax: 15000 },
  })

  const selectedSectors = watch('sectors')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (status === 'authenticated' && (session?.user as any)?.role !== 'CORPORATE') {
      router.push('/dashboard')
    }
  }, [status, session, router])

  const toggleSector = (sector: string) => {
    const current = selectedSectors ?? []
    setValue(
      'sectors',
      current.includes(sector) ? current.filter((s) => s !== sector) : [...current, sector]
    )
  }

  const onSubmit = async (data: ProjectForm) => {
    setServerError(null)

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    const json = await res.json()

    if (!res.ok) {
      setServerError(json.error ?? 'Failed to create project.')
      return
    }

    router.push('/dashboard')
  }

  if (status === 'loading') {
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
          Post Opportunity
        </p>
        <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--navy)' }}>
          Create Project Brief
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--slate)' }}>
          Describe what you need from an EIR and attract the right founder talent.
        </p>
      </div>

      {serverError && (
        <div
          className="mb-6 p-4 rounded-xl border text-sm"
          style={{ background: 'rgb(254 242 242)', borderColor: 'rgb(252 165 165)', color: 'rgb(185 28 28)' }}
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Overview */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
            Project Overview
          </h2>
          <div className="space-y-5">
            <Input
              label="Project Title"
              placeholder="e.g., EIR for AI-Powered Product Innovation"
              error={errors.title?.message}
              {...register('title')}
            />
            <Textarea
              label="Project Description"
              placeholder="Describe the initiative, the problem space, what the EIR will work on, and what success looks like..."
              error={errors.description?.message}
              className="min-h-[180px]"
              {...register('description')}
            />
            <Textarea
              label="Desired Outcomes (optional)"
              placeholder="List specific deliverables, milestones, or outcomes you're aiming for..."
              className="min-h-[120px]"
              {...register('desiredOutcomes')}
            />
          </div>
        </section>

        {/* Sectors */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
            Relevant Sectors
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--slate)' }}>
            Select sectors relevant to this project.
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

        {/* Terms */}
        <section
          className="p-6 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <h2 className="font-display text-xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
            Engagement Terms
          </h2>
          <div className="grid sm:grid-cols-3 gap-5">
            <Select
              label="Timeline"
              options={[
                { value: '3', label: '3 months' },
                { value: '6', label: '6 months' },
                { value: '12', label: '12 months' },
                { value: '18', label: '18 months' },
              ]}
              error={errors.timelineMonths?.message}
              {...register('timelineMonths', { valueAsNumber: true })}
            />
            <Input
              label="Budget Min ($/mo)"
              type="number"
              placeholder="5000"
              error={errors.budgetMin?.message}
              {...register('budgetMin', { valueAsNumber: true })}
            />
            <Input
              label="Budget Max ($/mo)"
              type="number"
              placeholder="25000"
              error={errors.budgetMax?.message}
              {...register('budgetMax', { valueAsNumber: true })}
            />
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          <Button type="submit" variant="accent" size="lg" loading={isSubmitting}>
            Post Project
          </Button>
        </div>
      </form>
    </div>
  )
}
