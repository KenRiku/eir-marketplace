import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

const featuredFounders = [
  {
    id: '1',
    name: 'Sarah Chen',
    headline: 'Former CEO of Series B SaaS startup, scaled to $20M ARR',
    sectors: ['Enterprise SaaS', 'AI/ML', 'B2B'],
    rateMin: 12000,
    rateMax: 18000,
    initials: 'SC',
  },
  {
    id: '2',
    name: 'Marcus Williams',
    headline: 'Co-founded two successful fintech companies, 2 exits',
    sectors: ['Fintech', 'Payments', 'Blockchain'],
    rateMin: 15000,
    rateMax: 22000,
    initials: 'MW',
  },
  {
    id: '3',
    name: 'Priya Sharma',
    headline: 'Built and sold a healthtech platform to a Fortune 100',
    sectors: ['Healthtech', 'Digital Health', 'Analytics'],
    rateMin: 10000,
    rateMax: 16000,
    initials: 'PS',
  },
  {
    id: '4',
    name: "James O'Brien",
    headline: 'Deep tech founder, PhD from MIT, 3 patents',
    sectors: ['Deep Tech', 'Climate', 'Hardware'],
    rateMin: 14000,
    rateMax: 20000,
    initials: 'JO',
  },
]

const companies = ['Goldman Sachs', 'Johnson & Johnson', 'Microsoft', 'General Motors', 'Walmart', 'Pfizer']

const steps = [
  {
    step: '01',
    title: 'Founders Create Profiles',
    description:
      'Ex-founders complete detailed profiles highlighting their sector expertise, stage experience, and availability for EIR engagements.',
  },
  {
    step: '02',
    title: 'Companies Post Projects',
    description:
      'Fortune 500 companies post confidential project briefs with desired outcomes, timelines, and compensation ranges.',
  },
  {
    step: '03',
    title: 'We Facilitate the Match',
    description:
      'Our team curates the best matches. Founders express interest, companies review, and we finalize the placement details.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section
        className="relative overflow-hidden py-24 lg:py-36"
        style={{ background: 'var(--navy)' }}
      >
        <div
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-5 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, var(--gold) 0%, transparent 70%)',
            transform: 'translate(30%, -30%)',
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-5 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
            transform: 'translate(-30%, 30%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-px w-8" style={{ background: 'var(--gold)' }} />
              <span
                className="text-sm font-medium tracking-widest uppercase"
                style={{ color: 'var(--gold)' }}
              >
                EIR Marketplace
              </span>
            </div>
            <h1
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight text-balance mb-8"
              style={{ color: 'var(--cream)' }}
            >
              Turn Exceptional Founders Into Your{' '}
              <span style={{ color: 'var(--gold)' }}>Innovation Advantage</span>
            </h1>
            <p
              className="text-lg sm:text-xl leading-relaxed mb-10 max-w-2xl"
              style={{ color: 'rgba(250,249,247,0.7)' }}
            >
              The premier marketplace connecting battle-tested ex-founders with Fortune 500 companies
              seeking entrepreneurial leadership for high-stakes innovation initiatives.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/sign-up"
                className="inline-flex items-center px-8 py-4 rounded-md font-semibold text-base transition-all hover:scale-105"
                style={{ background: 'var(--gold)', color: 'var(--navy)' }}
              >
                Get Started as Founder
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center px-8 py-4 rounded-md font-semibold text-base transition-all border hover:bg-white/10"
                style={{ borderColor: 'rgba(250,249,247,0.3)', color: 'var(--cream)' }}
              >
                Partner with Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-b border-[var(--border)]" style={{ background: 'var(--navy-light)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '3–6 mo', label: 'Typical Engagement' },
              { value: '$5–25k', label: 'Monthly Compensation' },
              { value: '20%', label: 'Placement Fee' },
              { value: '48hr', label: 'Match Turnaround' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div
                  className="font-display text-3xl sm:text-4xl font-bold mb-1"
                  style={{ color: 'var(--gold)' }}
                >
                  {stat.value}
                </div>
                <div className="text-sm font-medium" style={{ color: 'rgba(250,249,247,0.6)' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24" style={{ background: 'var(--cream)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p
              className="text-sm font-medium tracking-widest uppercase mb-3"
              style={{ color: 'var(--accent)' }}
            >
              The Process
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl font-bold"
              style={{ color: 'var(--navy)' }}
            >
              How It Works
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step) => (
              <div key={step.step} className="relative">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 font-display text-lg font-bold"
                  style={{ background: 'var(--navy)', color: 'var(--gold)' }}
                >
                  {step.step}
                </div>
                <h3
                  className="font-display text-xl font-semibold mb-3"
                  style={{ color: 'var(--navy)' }}
                >
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--slate)' }}>
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Founders */}
      <section className="py-24" style={{ background: 'white' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p
                className="text-sm font-medium tracking-widest uppercase mb-3"
                style={{ color: 'var(--accent)' }}
              >
                Featured Talent
              </p>
              <h2
                className="font-display text-4xl sm:text-5xl font-bold"
                style={{ color: 'var(--navy)' }}
              >
                Exceptional Founders
              </h2>
            </div>
            <Link
              href="/founders"
              className="text-sm font-medium underline-offset-4 hover:underline whitespace-nowrap"
              style={{ color: 'var(--accent)' }}
            >
              View all founders →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredFounders.map((founder) => (
              <div
                key={founder.id}
                className="group p-6 rounded-xl border transition-all hover:shadow-lg hover:-translate-y-1"
                style={{ borderColor: 'var(--border)', background: 'var(--cream)' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0"
                    style={{ background: 'var(--navy)', color: 'var(--gold)' }}
                  >
                    {founder.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>
                      {founder.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--slate-light)' }}>
                      ${(founder.rateMin / 1000).toFixed(0)}k–${(founder.rateMax / 1000).toFixed(0)}k/mo
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--slate)' }}>
                  {founder.headline}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {founder.sectors.slice(0, 2).map((s) => (
                    <Badge key={s} variant="accent">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Company Logos */}
      <section className="py-20 border-t border-[var(--border)]" style={{ background: 'var(--cream)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p
            className="text-center text-sm font-medium tracking-widest uppercase mb-12"
            style={{ color: 'var(--slate-light)' }}
          >
            Trusted by leading organizations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {companies.map((company) => (
              <span
                key={company}
                className="font-display text-xl font-semibold tracking-wide"
                style={{ color: 'var(--border-dark)' }}
              >
                {company}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-28 relative overflow-hidden" style={{ background: 'var(--navy)' }}>
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 50%, var(--gold) 0%, transparent 60%)',
          }}
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-balance"
            style={{ color: 'var(--cream)' }}
          >
            Ready to unlock entrepreneurial talent?
          </h2>
          <p className="text-lg mb-10 max-w-2xl mx-auto" style={{ color: 'rgba(250,249,247,0.65)' }}>
            Join the marketplace where Fortune 500 companies find the founder energy they need to
            drive meaningful innovation.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/sign-up"
              className="inline-flex items-center px-8 py-4 rounded-md font-semibold text-base transition-all hover:scale-105"
              style={{ background: 'var(--gold)', color: 'var(--navy)' }}
            >
              Join as a Founder
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center px-8 py-4 rounded-md font-semibold text-base transition-all border hover:bg-white/10"
              style={{ borderColor: 'rgba(250,249,247,0.3)', color: 'var(--cream)' }}
            >
              I Represent a Company
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t" style={{ background: 'var(--navy)', borderColor: 'rgba(255,255,255,0.1)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold" style={{ color: 'var(--gold)' }}>
              EIR
            </span>
            <span className="text-sm" style={{ color: 'rgba(250,249,247,0.5)' }}>
              Marketplace
            </span>
          </div>
          <p className="text-xs" style={{ color: 'rgba(250,249,247,0.4)' }}>
            © {new Date().getFullYear()} EIR Marketplace. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
