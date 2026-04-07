import { notFound, redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { PlacementTabs } from './placement-tabs'

interface Props {
  params: { id: string }
  searchParams: { tab?: string }
}

export default async function PlacementPage({ params, searchParams }: Props) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const currentUser = session.user as any
  const activeTab = searchParams.tab ?? 'overview'

  const placement = await prisma.placement.findUnique({
    where: { id: params.id },
    include: {
      projectBrief: {
        include: { companyProfile: true },
      },
      founderProfile: {
        include: { user: { select: { name: true } } },
      },
      milestones: { orderBy: { createdAt: 'asc' } },
      updates: {
        include: { author: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
      documents: {
        include: { uploader: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!placement) notFound()

  // Access control: only the founder, the corporate owner, or admin can view
  const isFounder = currentUser.role === 'FOUNDER' && placement.founderProfile.userId === currentUser.id
  const isAdmin = currentUser.role === 'ADMIN'
  let isCorporate = false

  if (currentUser.role === 'CORPORATE') {
    const companyProfile = await prisma.companyProfile.findUnique({
      where: { userId: currentUser.id },
    })
    isCorporate = companyProfile?.id === placement.projectBrief.companyProfileId
  }

  if (!isFounder && !isCorporate && !isAdmin) {
    redirect('/dashboard')
  }

  const founderInitials = placement.founderProfile.user?.name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '??'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div
        className="p-6 rounded-2xl border mb-8"
        style={{ borderColor: 'var(--border)', background: 'white' }}
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge variant={placement.status === 'ACTIVE' ? 'success' : placement.status === 'COMPLETED' ? 'navy' : 'danger'}>
            {placement.status}
          </Badge>
          <Badge variant="accent">{placement.projectBrief.companyProfile?.companyName}</Badge>
        </div>
        <h1 className="font-display text-2xl font-bold mb-3" style={{ color: 'var(--navy)' }}>
          {placement.projectBrief.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs"
              style={{ background: 'var(--navy)', color: 'var(--gold)' }}
            >
              {founderInitials}
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
              {placement.founderProfile.user?.name}
            </span>
          </div>
          {placement.startDate && (
            <span className="text-sm" style={{ color: 'var(--slate-light)' }}>
              Started {new Date(placement.startDate).toLocaleDateString()}
            </span>
          )}
          {placement.monthlyRate && (
            <span className="text-sm" style={{ color: 'var(--slate-light)' }}>
              ${placement.monthlyRate.toLocaleString()}/mo
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <PlacementTabs
        placement={placement}
        placementId={params.id}
        activeTab={activeTab}
        userId={currentUser.id}
      />
    </div>
  )
}
