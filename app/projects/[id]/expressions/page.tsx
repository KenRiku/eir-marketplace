import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ExpressionActions } from './expression-actions'

interface Props {
  params: { id: string }
}

export default async function ExpressionsPage({ params }: Props) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const currentUser = session.user as any
  if (currentUser.role !== 'CORPORATE') redirect('/dashboard')

  // Verify ownership
  const companyProfile = await prisma.companyProfile.findUnique({
    where: { userId: currentUser.id },
  })

  const project = await prisma.projectBrief.findUnique({
    where: { id: params.id },
  })

  if (!project || project.companyProfileId !== companyProfile?.id) {
    notFound()
  }

  const expressions = await prisma.expression.findMany({
    where: { projectBriefId: params.id },
    include: {
      founderProfile: {
        include: { user: { select: { name: true, email: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        href={`/projects/${params.id}`}
        className="inline-flex items-center gap-1.5 text-sm mb-8 hover:text-[var(--accent)] transition-colors"
        style={{ color: 'var(--slate)' }}
      >
        ← Back to Project
      </Link>

      <div className="mb-8">
        <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>
          Manage Expressions
        </p>
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>
          {project.title}
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--slate)' }}>
          {expressions.length} expression{expressions.length !== 1 ? 's' : ''} received
        </p>
      </div>

      {expressions.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 rounded-2xl border"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <div className="text-4xl mb-4">📬</div>
          <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
            No expressions yet
          </h3>
          <p className="text-sm" style={{ color: 'var(--slate)' }}>
            Founders haven&apos;t expressed interest in this project yet.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {expressions.map((expression: any) => (
            <Card key={expression.id} variant="elevated">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0"
                      style={{ background: 'var(--navy)', color: 'var(--gold)' }}
                    >
                      {expression.founderProfile.user?.name
                        ?.split(' ')
                        .map((n: string) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2) ?? '??'}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="font-semibold" style={{ color: 'var(--navy)' }}>
                          {expression.founderProfile.user?.name ?? 'Unknown'}
                        </p>
                        <Badge
                          variant={
                            expression.status === 'ACCEPTED'
                              ? 'success'
                              : expression.status === 'DECLINED'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {expression.status}
                        </Badge>
                      </div>

                      {expression.founderProfile.headline && (
                        <p className="text-sm mb-2" style={{ color: 'var(--slate)' }}>
                          {expression.founderProfile.headline}
                        </p>
                      )}

                      {expression.founderProfile.sectors.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {(expression.founderProfile.sectors as string[]).slice(0, 3).map((s) => (
                            <Badge key={s} variant="accent">{s}</Badge>
                          ))}
                        </div>
                      )}

                      {expression.message && (
                        <div
                          className="p-3 rounded-lg text-sm leading-relaxed"
                          style={{ background: 'var(--cream)', color: 'var(--slate)' }}
                        >
                          &quot;{expression.message}&quot;
                        </div>
                      )}

                      <p className="text-xs mt-2" style={{ color: 'var(--slate-light)' }}>
                        Received {new Date(expression.createdAt).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:items-end flex-shrink-0">
                    <Link href={`/founders/${expression.founderProfile.id}`}>
                      <button
                        className="text-xs font-medium underline-offset-2 hover:underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        View Profile
                      </button>
                    </Link>
                    {expression.status === 'PENDING' && (
                      <ExpressionActions
                        expressionId={expression.id}
                        projectId={params.id}
                      />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
