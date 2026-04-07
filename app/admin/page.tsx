import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AdminApproveButton } from './admin-approve-button'

export default async function AdminPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = session.user as any
  if (user.role !== 'ADMIN') redirect('/dashboard')

  // Aggregate stats
  const [totalUsers, totalFounders, totalCorporates, totalProjects, totalPlacements] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'FOUNDER' } }),
      prisma.user.count({ where: { role: 'CORPORATE' } }),
      prisma.projectBrief.count(),
      prisma.placement.count(),
    ])

  // Pending founder profiles
  const pendingProfiles = await prisma.founderProfile.findMany({
    where: { status: 'DRAFT' },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  })

  // All projects
  const projects = await prisma.projectBrief.findMany({
    include: {
      companyProfile: { select: { companyName: true } },
      _count: { select: { expressions: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  // All placements
  const placements = await prisma.placement.findMany({
    include: {
      projectBrief: { select: { title: true } },
      founderProfile: { include: { user: { select: { name: true } } } },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>
          Admin
        </p>
        <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--navy)' }}>
          Admin Dashboard
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-12">
        {[
          { label: 'Total Users', value: totalUsers },
          { label: 'Founders', value: totalFounders },
          { label: 'Corporates', value: totalCorporates },
          { label: 'Projects', value: totalProjects },
          { label: 'Placements', value: totalPlacements },
        ].map((stat) => (
          <Card key={stat.label} variant="elevated">
            <CardContent className="pt-5 pb-5">
              <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                {stat.label}
              </p>
              <p className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending Profiles */}
      <section className="mb-12">
        <h2 className="font-display text-2xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
          Pending Founder Profiles ({pendingProfiles.length})
        </h2>
        {pendingProfiles.length === 0 ? (
          <div
            className="p-8 rounded-xl border text-center"
            style={{ borderColor: 'var(--border)', background: 'white' }}
          >
            <p className="text-sm" style={{ color: 'var(--slate-light)' }}>
              No profiles pending approval.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <table className="w-full text-sm">
              <thead style={{ background: 'var(--cream)' }}>
                <tr>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Founder</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Email</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Headline</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Status</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingProfiles.map((profile: any) => (
                  <tr
                    key={profile.id}
                    className="border-t"
                    style={{ borderColor: 'var(--border)', background: 'white' }}
                  >
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--navy)' }}>
                      <Link href={`/founders/${profile.id}`} className="hover:text-[var(--accent)] transition-colors">
                        {profile.user?.name ?? 'Unknown'}
                      </Link>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--slate)' }}>
                      {profile.user?.email}
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate" style={{ color: 'var(--slate)' }}>
                      {profile.headline ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="warning">{profile.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <AdminApproveButton profileId={profile.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All Projects */}
      <section className="mb-12">
        <h2 className="font-display text-2xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
          Recent Projects
        </h2>
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--cream)' }}>
              <tr>
                <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Title</th>
                <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Company</th>
                <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Status</th>
                <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Expressions</th>
                <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project: any) => (
                <tr
                  key={project.id}
                  className="border-t"
                  style={{ borderColor: 'var(--border)', background: 'white' }}
                >
                  <td className="px-4 py-3 font-medium max-w-xs truncate" style={{ color: 'var(--navy)' }}>
                    <Link href={`/projects/${project.id}`} className="hover:text-[var(--accent)] transition-colors">
                      {project.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--slate)' }}>
                    {project.companyProfile?.companyName ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={project.status === 'OPEN' ? 'success' : project.status === 'FILLED' ? 'navy' : 'danger'}>
                      {project.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--slate)' }}>
                    {project._count?.expressions ?? 0}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--slate-light)' }}>
                    {new Date(project.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Placements */}
      <section>
        <h2 className="font-display text-2xl font-semibold mb-5" style={{ color: 'var(--navy)' }}>
          Recent Placements
        </h2>
        {placements.length === 0 ? (
          <div
            className="p-8 rounded-xl border text-center"
            style={{ borderColor: 'var(--border)', background: 'white' }}
          >
            <p className="text-sm" style={{ color: 'var(--slate-light)' }}>No placements yet.</p>
          </div>
        ) : (
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <table className="w-full text-sm">
              <thead style={{ background: 'var(--cream)' }}>
                <tr>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Project</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Founder</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Status</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Start Date</th>
                  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--navy)' }}>Link</th>
                </tr>
              </thead>
              <tbody>
                {placements.map((placement: any) => (
                  <tr
                    key={placement.id}
                    className="border-t"
                    style={{ borderColor: 'var(--border)', background: 'white' }}
                  >
                    <td className="px-4 py-3 max-w-xs truncate" style={{ color: 'var(--navy)' }}>
                      {placement.projectBrief.title}
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--slate)' }}>
                      {placement.founderProfile.user?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={placement.status === 'ACTIVE' ? 'success' : placement.status === 'COMPLETED' ? 'navy' : 'danger'}>
                        {placement.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--slate-light)' }}>
                      {placement.startDate ? new Date(placement.startDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/placements/${placement.id}`} className="text-[var(--accent)] hover:underline">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
