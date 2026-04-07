import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const ALL_SECTORS = [
  'Enterprise SaaS', 'AI/ML', 'Fintech', 'Healthtech', 'Deep Tech',
  'Consumer', 'Marketplace', 'Climate', 'B2B', 'Hardware',
]

interface SearchParams {
  sectors?: string | string[]
  timeline?: string
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const session = await auth()
  const currentUser = session?.user as any
  const role = currentUser?.role

  const sectorFilter = searchParams.sectors
    ? Array.isArray(searchParams.sectors)
      ? searchParams.sectors
      : [searchParams.sectors]
    : []

  const timelineFilter = searchParams.timeline ? parseInt(searchParams.timeline) : undefined

  const projects = await prisma.projectBrief.findMany({
    where: {
      status: 'OPEN',
      ...(sectorFilter.length > 0 ? { sectors: { hasSome: sectorFilter } } : {}),
      ...(timelineFilter ? { timelineMonths: timelineFilter } : {}),
    },
    include: {
      companyProfile: true,
      _count: { select: { expressions: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>
            Opportunities
          </p>
          <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--navy)' }}>
            Open Projects
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--slate)' }}>
            {projects.length} project{projects.length !== 1 ? 's' : ''} currently seeking EIR talent
          </p>
        </div>
        {role === 'CORPORATE' && (
          <Link href="/projects/new">
            <Button variant="accent" size="md">+ Post Project</Button>
          </Link>
        )}
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            <div
              className="p-5 rounded-xl border"
              style={{ borderColor: 'var(--border)', background: 'white' }}
            >
              <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--navy)' }}>
                Filter by Sector
              </h3>
              <form className="space-y-2.5">
                {ALL_SECTORS.map((sector) => (
                  <label key={sector} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      name="sectors"
                      value={sector}
                      defaultChecked={sectorFilter.includes(sector)}
                      className="rounded"
                    />
                    <span className="text-sm" style={{ color: 'var(--slate)' }}>{sector}</span>
                  </label>
                ))}

                <div className="pt-2 border-t border-[var(--border)]">
                  <p className="text-xs font-medium mb-2" style={{ color: 'var(--slate)' }}>Timeline</p>
                  <select
                    name="timeline"
                    defaultValue={timelineFilter?.toString() ?? ''}
                    className="w-full text-sm border rounded-md px-2 py-1.5 border-[var(--border)]"
                  >
                    <option value="">Any duration</option>
                    <option value="3">3 months</option>
                    <option value="6">6 months</option>
                    <option value="12">12 months</option>
                  </select>
                </div>

                <Button type="submit" variant="default" size="sm" className="w-full mt-2">
                  Apply Filters
                </Button>
              </form>
            </div>
          </div>
        </aside>

        {/* Project List */}
        <div className="flex-1">
          {projects.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-24 rounded-2xl border"
              style={{ borderColor: 'var(--border)', background: 'white' }}
            >
              <div className="text-4xl mb-4">📋</div>
              <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
                No projects found
              </h3>
              <p className="text-sm text-center max-w-sm" style={{ color: 'var(--slate)' }}>
                {sectorFilter.length > 0
                  ? 'Try removing some filters to see more projects.'
                  : 'No open projects right now. Check back soon.'}
              </p>
              {sectorFilter.length > 0 && (
                <Link href="/projects" className="mt-4">
                  <Button variant="outline" size="sm">Clear Filters</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {projects.map((project: any) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  role={role}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProjectCard({ project, role }: { project: any; role?: string }) {
  return (
    <div
      className="p-6 rounded-xl border transition-all hover:shadow-md"
      style={{ borderColor: 'var(--border)', background: 'white' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="accent">{project.companyProfile?.companyName ?? 'Company'}</Badge>
            <Badge variant={project.status === 'OPEN' ? 'success' : 'warning'}>{project.status}</Badge>
          </div>
          <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
            {project.title}
          </h3>
          <p className="text-sm leading-relaxed line-clamp-3 mb-4" style={{ color: 'var(--slate)' }}>
            {project.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.sectors.map((s: string) => (
              <Badge key={s} variant="default">{s}</Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'var(--slate-light)' }}>
            {project.timelineMonths && (
              <span>⏱ {project.timelineMonths} month{project.timelineMonths !== 1 ? 's' : ''}</span>
            )}
            {project.budgetMin && (
              <span>
                💰 ${(project.budgetMin / 1000).toFixed(0)}k–${(project.budgetMax! / 1000).toFixed(0)}k/mo
              </span>
            )}
            <span>💬 {project._count?.expressions ?? 0} expression{(project._count?.expressions ?? 0) !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:items-end flex-shrink-0">
          <Link href={`/projects/${project.id}`}>
            <Button variant="outline" size="sm">View Details</Button>
          </Link>
          {role === 'FOUNDER' && (
            <Link href={`/projects/${project.id}`}>
              <Button variant="accent" size="sm">Express Interest</Button>
            </Link>
          )}
          {role === 'CORPORATE' && (
            <Link href={`/projects/${project.id}/expressions`}>
              <Button variant="ghost" size="sm">Manage</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
