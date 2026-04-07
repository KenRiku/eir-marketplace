import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const ALL_SECTORS = [
  'Enterprise SaaS', 'AI/ML', 'Fintech', 'Healthtech', 'Deep Tech',
  'Consumer', 'Marketplace', 'Climate', 'B2B', 'Hardware',
]

interface SearchParams {
  sectors?: string | string[]
  availability?: string
}

export default async function FoundersPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sectorFilter = searchParams.sectors
    ? Array.isArray(searchParams.sectors)
      ? searchParams.sectors
      : [searchParams.sectors]
    : []

  const founders = await prisma.founderProfile.findMany({
    where: {
      status: 'ACTIVE',
      ...(sectorFilter.length > 0
        ? { sectors: { hasSome: sectorFilter } }
        : {}),
    },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>
          Talent Directory
        </p>
        <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--navy)' }}>
          Browse Founders
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--slate)' }}>
          {founders.length} founder{founders.length !== 1 ? 's' : ''} available for EIR engagements
        </p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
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
                  <label key={sector} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      name="sectors"
                      value={sector}
                      defaultChecked={sectorFilter.includes(sector)}
                      className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
                    />
                    <span className="text-sm group-hover:text-[var(--accent)] transition-colors" style={{ color: 'var(--slate)' }}>
                      {sector}
                    </span>
                  </label>
                ))}
                <div className="pt-3 border-t border-[var(--border)]">
                  <Button type="submit" variant="default" size="sm" className="w-full">
                    Apply Filters
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </aside>

        {/* Founder Grid */}
        <div className="flex-1">
          {founders.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-24 rounded-2xl border"
              style={{ borderColor: 'var(--border)', background: 'white' }}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4 text-2xl"
                style={{ background: 'var(--cream)' }}
              >
                🔍
              </div>
              <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--navy)' }}>
                No founders found
              </h3>
              <p className="text-sm text-center max-w-sm" style={{ color: 'var(--slate)' }}>
                {sectorFilter.length > 0
                  ? 'Try removing some filters to see more founders.'
                  : 'No active founder profiles yet. Check back soon.'}
              </p>
              {sectorFilter.length > 0 && (
                <Link href="/founders" className="mt-4">
                  <Button variant="outline" size="sm">Clear Filters</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {founders.map((founder: any) => (
                <FounderCard key={founder.id} founder={founder} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FounderCard({ founder }: { founder: Record<string, any> }) {
  const initials = founder.user?.name
    ? founder.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??'

  return (
    <div
      className="group p-6 rounded-xl border transition-all hover:shadow-lg hover:-translate-y-0.5"
      style={{ borderColor: 'var(--border)', background: 'white' }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0"
          style={{ background: 'var(--navy)', color: 'var(--gold)' }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate" style={{ color: 'var(--navy)' }}>
            {founder.user?.name ?? 'Founder'}
          </p>
          {founder.rateMin && (
            <p className="text-xs" style={{ color: 'var(--slate-light)' }}>
              ${(founder.rateMin / 1000).toFixed(0)}k–${(founder.rateMax! / 1000).toFixed(0)}k/mo
            </p>
          )}
        </div>
      </div>

      {founder.headline && (
        <p className="text-xs leading-relaxed mb-4 line-clamp-2" style={{ color: 'var(--slate)' }}>
          {founder.headline}
        </p>
      )}

      {founder.sectors.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {founder.sectors.slice(0, 3).map((s: string) => (
            <Badge key={s} variant="accent">{s}</Badge>
          ))}
          {founder.sectors.length > 3 && (
            <Badge variant="default">+{founder.sectors.length - 3}</Badge>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
        <Badge variant={founder.availabilityStart ? 'success' : 'default'}>
          {founder.availabilityStart
            ? `Available ${new Date(founder.availabilityStart).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
            : 'Availability TBD'}
        </Badge>
        <Link href={`/founders/${founder.id}`}>
          <Button variant="outline" size="sm">View Profile</Button>
        </Link>
      </div>
    </div>
  )
}
