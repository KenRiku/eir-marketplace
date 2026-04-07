import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = session.user as any
  const role = user.role
  const userId = user.id

  if (role === 'ADMIN') redirect('/admin')

  // Fetch relevant data
  let founderProfile = null
  let expressionsCount = 0
  let projectsCount = 0
  let pendingExpressionsCount = 0

  if (role === 'FOUNDER') {
    founderProfile = await prisma.founderProfile.findUnique({
      where: { userId },
      include: { expressions: { orderBy: { createdAt: 'desc' }, take: 5 } },
    })
    expressionsCount = founderProfile?._count?.expressions ?? (founderProfile?.expressions.length ?? 0)
  }

  if (role === 'CORPORATE') {
    const companyProfile = await prisma.companyProfile.findUnique({
      where: { userId },
      include: {
        projectBriefs: {
          orderBy: { createdAt: 'desc' },
          include: { _count: { select: { expressions: true } } },
        },
      },
    })
    projectsCount = companyProfile?.projectBriefs.length ?? 0
    pendingExpressionsCount =
      companyProfile?.projectBriefs.reduce(
        (sum: number, p: any) => sum + (p._count?.expressions ?? 0),
        0
      ) ?? 0
  }

  const profileComplete = founderProfile?.headline && founderProfile?.bio && founderProfile?.sectors?.length > 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>
          Dashboard
        </p>
        <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--navy)' }}>
          Welcome back, {session.user?.name?.split(' ')[0]}
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--slate)' }}>
          {role === 'FOUNDER'
            ? 'Manage your profile and track your project opportunities.'
            : 'Manage your projects and connect with exceptional founders.'}
        </p>
      </div>

      {role === 'FOUNDER' && (
        <div className="space-y-8">
          {/* Profile completion alert */}
          {!profileComplete && (
            <div
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl border"
              style={{ background: 'rgb(254 249 195)', borderColor: 'rgb(253 224 71)' }}
            >
              <div>
                <p className="font-semibold text-sm" style={{ color: 'rgb(113 63 18)' }}>
                  Complete your profile to appear in search results
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'rgb(161 98 7)' }}>
                  Add your headline, bio, and sector experience to get matched with opportunities.
                </p>
              </div>
              <Link href="/profile">
                <Button variant="default" size="sm">
                  Complete Profile
                </Button>
              </Link>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Card variant="elevated">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                  Profile Status
                </p>
                <div className="flex items-center gap-2">
                  <Badge variant={founderProfile?.status === 'ACTIVE' ? 'success' : 'warning'}>
                    {founderProfile?.status ?? 'No Profile'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
            <Card variant="elevated">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                  Total Expressions
                </p>
                <p className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>
                  {founderProfile?.expressions.length ?? 0}
                </p>
              </CardContent>
            </Card>
            <Card variant="elevated">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                  Rate Range
                </p>
                <p className="font-display text-xl font-bold" style={{ color: 'var(--navy)' }}>
                  {founderProfile?.rateMin
                    ? `$${(founderProfile.rateMin / 1000).toFixed(0)}k–$${(founderProfile.rateMax! / 1000).toFixed(0)}k/mo`
                    : 'Not set'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid sm:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/profile" className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--cream)] transition-colors group">
                    <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                      Edit My Profile
                    </span>
                    <span style={{ color: 'var(--accent)' }}>→</span>
                  </Link>
                  <Link href="/projects" className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--cream)] transition-colors group">
                    <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                      Browse Open Projects
                    </span>
                    <span style={{ color: 'var(--accent)' }}>→</span>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Expressions</CardTitle>
              </CardHeader>
              <CardContent>
                {founderProfile?.expressions.length ? (
                  <div className="space-y-2">
                    {founderProfile.expressions.slice(0, 4).map((exp: any) => (
                      <div key={exp.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                        <span className="text-xs text-[var(--slate)]">
                          {new Date(exp.createdAt).toLocaleDateString()}
                        </span>
                        <Badge
                          variant={
                            exp.status === 'ACCEPTED'
                              ? 'success'
                              : exp.status === 'DECLINED'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {exp.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--slate-light)]">
                    No expressions yet.{' '}
                    <Link href="/projects" className="text-[var(--accent)] hover:underline">
                      Browse projects
                    </Link>{' '}
                    to get started.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {role === 'CORPORATE' && (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Card variant="elevated">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                  Active Projects
                </p>
                <p className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>
                  {projectsCount}
                </p>
              </CardContent>
            </Card>
            <Card variant="elevated">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                  Total Expressions
                </p>
                <p className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>
                  {pendingExpressionsCount}
                </p>
              </CardContent>
            </Card>
            <Card variant="elevated">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--slate)' }}>
                  Account Type
                </p>
                <Badge variant="navy">Corporate</Badge>
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid sm:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/projects/new" className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--cream)] transition-colors">
                    <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                      Post New Project
                    </span>
                    <span style={{ color: 'var(--accent)' }}>→</span>
                  </Link>
                  <Link href="/founders" className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--cream)] transition-colors">
                    <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                      Browse Founder Profiles
                    </span>
                    <span style={{ color: 'var(--accent)' }}>→</span>
                  </Link>
                  <Link href="/projects" className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--cream)] transition-colors">
                    <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                      Manage My Projects
                    </span>
                    <span style={{ color: 'var(--accent)' }}>→</span>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Getting Started</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { step: '1', text: 'Post a project brief with your requirements' },
                    { step: '2', text: 'Review founder expressions and profiles' },
                    { step: '3', text: 'Accept the best match and start the engagement' },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-3">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: 'var(--navy)', color: 'var(--gold)' }}
                      >
                        {item.step}
                      </div>
                      <p className="text-sm text-[var(--slate)]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
