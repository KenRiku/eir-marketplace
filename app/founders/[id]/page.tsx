import { notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  params: { id: string }
}

export default async function FounderProfilePage({ params }: Props) {
  const session = await auth()
  const currentUser = session?.user as any
  const role = currentUser?.role

  const founder = await prisma.founderProfile.findUnique({
    where: { id: params.id },
    include: { user: { select: { name: true, email: true } } },
  })

  if (!founder) notFound()

  // Only show ACTIVE profiles to non-admins (except the profile owner)
  if (founder.status !== 'ACTIVE' && role !== 'ADMIN' && currentUser?.id !== founder.userId) {
    notFound()
  }

  const initials = founder.user?.name
    ? founder.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back link */}
      <Link
        href="/founders"
        className="inline-flex items-center gap-1.5 text-sm mb-8 hover:text-[var(--accent)] transition-colors"
        style={{ color: 'var(--slate)' }}
      >
        ← Back to Founders
      </Link>

      {/* Profile Header */}
      <div
        className="p-8 rounded-2xl border mb-8"
        style={{ borderColor: 'var(--border)', background: 'white' }}
      >
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center font-display text-2xl font-bold flex-shrink-0"
            style={{ background: 'var(--navy)', color: 'var(--gold)' }}
          >
            {initials}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold mb-1" style={{ color: 'var(--navy)' }}>
                  {founder.user?.name ?? 'Unnamed Founder'}
                </h1>
                {founder.headline && (
                  <p className="text-base" style={{ color: 'var(--slate)' }}>
                    {founder.headline}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant={founder.status === 'ACTIVE' ? 'success' : 'warning'}>
                  {founder.status}
                </Badge>
                {role === 'ADMIN' && (
                  <Badge variant="navy">Admin View</Badge>
                )}
              </div>
            </div>

            {founder.rateMin && (
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold" style={{ background: 'var(--accent-pale)', color: 'var(--accent)' }}>
                ${(founder.rateMin / 1000).toFixed(0)}k – ${(founder.rateMax! / 1000).toFixed(0)}k / month
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {founder.bio && (
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--slate)' }}>
                  {founder.bio}
                </p>
              </CardContent>
            </Card>
          )}

          {founder.sectors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sector Expertise</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(founder.sectors as string[]).map((s) => (
                    <Badge key={s} variant="accent">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {founder.skills.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(founder.skills as string[]).map((s) => (
                    <Badge key={s} variant="default">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {founder.stageExperience.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Stage Experience</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(founder.stageExperience as string[]).map((s) => (
                    <Badge key={s} variant="gold">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Availability */}
          <Card>
            <CardHeader>
              <CardTitle>Availability</CardTitle>
            </CardHeader>
            <CardContent>
              {founder.availabilityStart ? (
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>
                      Available from
                    </p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                      {new Date(founder.availabilityStart).toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  {founder.availabilityEnd && (
                    <div>
                      <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>
                        Available until
                      </p>
                      <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                        {new Date(founder.availabilityEnd).toLocaleDateString('en-US', {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm" style={{ color: 'var(--slate-light)' }}>
                  Availability not specified
                </p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          {role === 'CORPORATE' && (
            <Card>
              <CardContent className="pt-6">
                <Link href="/projects/new">
                  <Button variant="accent" size="md" className="w-full">
                    Invite to Project
                  </Button>
                </Link>
                <p className="text-xs text-center mt-2" style={{ color: 'var(--slate-light)' }}>
                  Post a project to connect with this founder
                </p>
              </CardContent>
            </Card>
          )}

          {role === 'ADMIN' && (
            <Card>
              <CardHeader>
                <CardTitle>Admin Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <form action={`/api/admin/founders/${founder.id}/approve`} method="POST">
                  <Button
                    type="submit"
                    variant="accent"
                    size="sm"
                    className="w-full"
                    disabled={founder.status === 'ACTIVE'}
                  >
                    {founder.status === 'ACTIVE' ? 'Already Active' : 'Approve Profile'}
                  </Button>
                </form>
                <p className="text-xs text-center" style={{ color: 'var(--slate-light)' }}>
                  Current status: <strong>{founder.status}</strong>
                </p>
              </CardContent>
            </Card>
          )}

          {founder.linkedinUrl && (
            <a
              href={founder.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm" className="w-full">
                View LinkedIn Profile
              </Button>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
