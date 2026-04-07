import Link from 'next/link'
import { auth, signOut } from '@/auth'

export async function Navbar() {
  const session = await auth()
  const role = (session?.user as any)?.role

  return (
    <header
      className="sticky top-0 z-50 border-b border-[var(--border)] bg-white/90 backdrop-blur-md"
      style={{ backdropFilter: 'blur(12px)' }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span
            className="font-display text-2xl font-bold"
            style={{ color: 'var(--gold)' }}
          >
            EIR
          </span>
          <span className="text-sm font-medium text-[var(--slate)] tracking-wide hidden sm:inline">
            Marketplace
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          {!session && (
            <>
              <NavLink href="/founders">Browse Founders</NavLink>
              <NavLink href="/projects">Browse Projects</NavLink>
            </>
          )}
          {role === 'FOUNDER' && (
            <>
              <NavLink href="/dashboard">Dashboard</NavLink>
              <NavLink href="/projects">Browse Projects</NavLink>
              <NavLink href="/profile">My Profile</NavLink>
            </>
          )}
          {role === 'CORPORATE' && (
            <>
              <NavLink href="/dashboard">Dashboard</NavLink>
              <NavLink href="/founders">Browse Founders</NavLink>
              <NavLink href="/projects/new">Post Project</NavLink>
            </>
          )}
          {role === 'ADMIN' && (
            <NavLink href="/admin">Admin Panel</NavLink>
          )}
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          {!session ? (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[var(--navy)] hover:text-[var(--accent)] transition-colors"
              >
                Login
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium bg-[var(--navy)] text-white hover:bg-[var(--navy-light)] transition-colors"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm text-[var(--slate)] hidden sm:inline">
                {session.user?.name}
              </span>
              <form
                action={async () => {
                  'use server'
                  await signOut({ redirectTo: '/' })
                }}
              >
                <button
                  type="submit"
                  className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--cream)] transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </form>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-sm font-medium text-[var(--slate)] hover:text-[var(--navy)] transition-colors relative after:absolute after:-bottom-0.5 after:left-0 after:w-0 after:h-0.5 after:bg-[var(--accent)] hover:after:w-full after:transition-all"
    >
      {children}
    </Link>
  )
}
