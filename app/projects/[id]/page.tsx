import { notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ExpressInterestModal } from './express-interest-modal'

interface Props {
  params: { id: string }
}

export default async function ProjectDetailPage({ params }: Props) {
  const session = await auth()
  const currentUser = session?.user as any
  const role = currentUser?.role

  const project = await prisma.projectBrief.findUnique({
    where: { id: params.id },
    include: {
      companyProfile: true,
      _count: { select: { expressions: true } },
    },
  })

  if (!project) notFound()

  // Check if the current founder already expressed interest
  let hasExpressed = false
  if (role === 'FOUNDER' && currentUser?.id) {
    const founderProfile = await prisma.founderProfile.findUnique({
      where: { userId: currentUser.id },
    })
    if (founderProfile) {
      const existing = await prisma.expression.findUnique({
        where: {
          founderProfileId_projectBriefId: {
            founderProfileId: founderProfile.id,
            projectBriefId: params.id,
          },
        },
      })
      hasExpressed = !!existing
    }
  }

  // Check if this is the corporate owner's project
  let isOwner = false
  if (role === 'CORPORATE' && currentUser?.id) {
    const companyProfile = await prisma.companyProfile.findUnique({
      where: { userId: currentUser.id },
    })
    isOwner = companyProfile?.id === project.companyProfileId
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm mb-8 hover:text-[var(--accent)] transition-colors"
        style={{ color: 'var(--slate)' }}
      >
        ← Back to Projects
      </Link>

      {/* Header */}
      <div
        className="p-8 rounded-2xl border mb-8"
        style={{ borderColor: 'var(--border)', background: 'white' }}
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge variant="accent">{project.companyProfile?.companyName}</Badge>
          <Badge variant={project.status === 'OPEN' ? 'success' : 'warning'}>{project.status}</Badge>
        </div>
        <h1 className="font-display text-3xl font-bold mb-4" style={{ color: 'var(--navy)' }}>
          {project.title}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'var(--slate-light)' }}>
          {project.timelineMonths && (
            <span>⏱ {project.timelineMonths} month engagement</span>
          )}
          {project.budgetMin && (
            <span>
              💰 ${(project.budgetMin / 1000).toFixed(0)}k–${(project.budgetMax! / 1000).toFixed(0)}k/mo
            </span>
          )}
          <span>💬 {project._count?.expressions} expression{project._count?.expressions !== 1 ? 's' : ''}</span>
          <span>📅 Posted {new Date(project.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--slate)' }}>
                {project.description}
              </p>
            </CardContent>
          </Card>

          {project.desiredOutcomes && (
            <Card>
              <CardHeader>
                <CardTitle>Desired Outcomes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--slate)' }}>
                  {project.desiredOutcomes}
                </p>
              </CardContent>
            </Card>
          )}

          {project.sectors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Relevant Sectors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(project.sectors as string[]).map((s) => (
                    <Badge key={s} variant="accent">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* CTA for founders */}
          {role === 'FOUNDER' && project.status === 'OPEN' && (
            <Card variant="elevated">
              <CardContent className="pt-6">
                {hasExpressed ? (
                  <div
                    className="p-3 rounded-lg text-sm text-center font-medium"
                    style={{ background: 'var(--accent-pale)', color: 'var(--accent)' }}
                  >
                    ✓ You&apos;ve expressed interest
                  </div>
                ) : (
                  <ExpressInterestModal projectId={params.id} />
                )}
              </CardContent>
            </Card>
          )}

          {/* Owner actions */}
          {isOwner && (
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Manage Project</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href={`/projects/${params.id}/expressions`}>
                  <Button variant="accent" size="sm" className="w-full">
                    View Expressions ({project._count?.expressions})
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Engagement Details */}
          <Card>
            <CardHeader>
              <CardTitle>Engagement Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.timelineMonths && (
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>
                    Duration
                  </p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                    {project.timelineMonths} months
                  </p>
                </div>
              )}
              {project.budgetMin && (
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>
                    Monthly Compensation
                  </p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                    ${project.budgetMin.toLocaleString()} – ${project.budgetMax!.toLocaleString()}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>
                  Company
                </p>
                <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                  {project.companyProfile?.companyName}
                </p>
              </div>
            </CardContent>
          </Card>

          {!session && (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-sm mb-3" style={{ color: 'var(--slate)' }}>
                  Sign in to express interest in this project
                </p>
                <Link href="/login">
                  <Button variant="default" size="sm" className="w-full">Sign In</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
