# EIR Marketplace — Developer Context

## What This Project Is

EIR Marketplace is a two-sided marketplace that connects vetted ex-founders with Fortune 500 companies seeking short-term (3–6 month) Entrepreneurs-in-Residence for internal innovation projects. Founders browse open project briefs and express interest; corporate innovation leads post briefs and review applicants. When an expression is accepted, a Placement is created with a dedicated workspace for milestone tracking, status updates, and document sharing. The platform is intentionally concierge-assisted for the MVP — the first 10 placements will be curated manually. Revenue model: 20% placement fee on contract value.

## Architecture

```
/
├── app/                    # Next.js App Router
│   ├── api/               # REST API routes (server-side only)
│   │   ├── auth/          # NextAuth handlers + user registration
│   │   ├── profile/       # Founder profile CRUD
│   │   ├── projects/      # Project brief CRUD + expressions
│   │   ├── expressions/   # Expression accept/decline
│   │   ├── placements/    # Milestone & update CRUD
│   │   ├── milestones/    # Milestone status updates
│   │   └── admin/         # Admin approval actions
│   ├── admin/             # Admin dashboard page
│   ├── dashboard/         # Role-based user dashboard
│   ├── founders/          # Founder directory + profile detail
│   ├── login/             # Auth pages
│   ├── sign-up/
│   ├── placements/        # Placement workspace (tabbed)
│   ├── profile/           # Founder profile edit
│   └── projects/          # Project browse + detail + expressions
├── components/
│   ├── ui/               # Design system primitives
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   └── select.tsx
│   ├── navbar.tsx         # Server component — role-aware navigation
│   └── session-provider.tsx  # Client wrapper for NextAuth SessionProvider
├── lib/
│   ├── prisma.ts          # Prisma client singleton with Neon adapter
│   ├── utils.ts           # cn(), formatCurrency(), formatDate()
│   └── generated/prisma/  # Prisma 7 generated client (gitignored)
├── prisma/
│   └── schema.prisma      # Database schema
├── auth.ts                # Full NextAuth config (server-only, imports prisma)
├── auth.config.ts         # Edge-safe NextAuth config (no DB imports)
├── middleware.ts           # Route protection using edge-safe auth config
└── prisma.config.ts       # Prisma 7 config file (sets DATABASE_URL)
```

## Key Files

| File | Responsibility |
|------|---------------|
| `auth.ts` | Full credentials provider with bcrypt + DB lookup; JWT/session callbacks |
| `auth.config.ts` | Edge-runtime-safe auth config; used by middleware only |
| `middleware.ts` | Protects `/dashboard`, `/profile`, `/projects/new`, `/placements`, `/admin` |
| `lib/prisma.ts` | Singleton PrismaClient with PrismaNeon adapter; dev hot-reload safe |
| `prisma/schema.prisma` | All 9 models + enums; Postgres arrays for sectors/skills |
| `app/api/auth/register/route.ts` | POST user signup; creates CompanyProfile if role=CORPORATE |
| `app/api/projects/[id]/express/route.ts` | POST expression of interest; validates founder has a profile |
| `app/api/expressions/[id]/route.ts` | PATCH accept/decline; auto-creates Placement on accept |

## Data Flow

**Sign-up:**
`sign-up/page.tsx` (client form) → `POST /api/auth/register` (creates User + optional CompanyProfile) → `signIn('credentials')` (establishes session) → `router.push('/dashboard')`

**Project creation:**
`projects/new/page.tsx` (client form) → `POST /api/projects` (auth check → upsert CompanyProfile → create ProjectBrief) → redirect to dashboard

**Express interest:**
`projects/[id]/page.tsx` → `ExpressInterestModal` (client) → `POST /api/projects/[id]/express` (verify founder profile → check dupe → create Expression)

**Accept expression:**
`projects/[id]/expressions/page.tsx` → Accept button → `PATCH /api/expressions/[id]` (verify ownership → update status → create Placement)

**Milestone update:**
`placements/[id]/page.tsx` (tabbed client component) → `PATCH /api/milestones/[id]` → DB update → re-fetch

## Stack Decisions

- **Prisma 7 + Neon**: Prisma 7 uses a new generated client format (output: TypeScript files in `lib/generated/prisma/`). The `PrismaNeon` adapter is required — SQLite and the old `@prisma/client` default won't work on Vercel serverless.
- **Auth config split**: `auth.ts` imports `lib/prisma.ts` which uses Node.js built-ins. Next.js middleware runs in the Edge runtime which can't use Node.js APIs. So `auth.config.ts` is a lightweight config (no DB imports) used only by middleware; `auth.ts` extends it with the credentials provider.
- **JWT sessions**: Avoids a session table in the DB; role and user ID are embedded in the JWT token via `callbacks.jwt` and exposed on `session.user` via `callbacks.session`.
- **TypeScript ignoreBuildErrors**: Set to `true` so minor type issues in Prisma 7's generated code don't block deployment.
- **No payment processing**: Intentionally out of scope for MVP. Revenue (20% fee) is handled manually offline.

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Neon PostgreSQL connection string (pooled or direct) |
| `AUTH_SECRET` | JWT signing secret for NextAuth. Generate: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Base URL for auth redirects. `http://localhost:3000` locally, your domain in prod |

## How to Run Locally

```bash
npm install
cp .env.example .env.local
# fill in DATABASE_URL and AUTH_SECRET in .env.local
npx prisma migrate dev --name init
npm run dev
```

## Known Quirks

1. **Prisma 7 client location**: The generated client is in `lib/generated/prisma/`, NOT in `node_modules/@prisma/client`. This is Prisma 7's new design. Import types from `@/lib/generated/prisma/client` or just use `@/lib/prisma` for the singleton.

2. **`node:*` imports in middleware**: If you ever import `lib/prisma.ts` (directly or transitively) from `middleware.ts`, the build will fail with "UnhandledSchemeError: Reading from node:crypto". Always use `auth.config.ts` in middleware, never `auth.ts`.

3. **Array fields**: PostgreSQL arrays (`sectors`, `skills`, `stageExperience`) are stored as Postgres native arrays. Prisma handles serialization. Filtering uses `hasSome: [...]`.

4. **Session user type**: `session.user` from NextAuth doesn't include `id` or `role` by default. These are added via JWT/session callbacks in `auth.ts` and must be accessed as `(session.user as any).id` or `(session.user as any).role` — or extend the Session type in a `next-auth.d.ts` declaration file.

5. **Admin creation**: No admin signup UI. Create user normally, then run:
   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'your@email.com';
   ```

## What's NOT Implemented (MVP Scope)

- **Payment processing**: No Stripe integration. Placement fees are handled offline.
- **File upload**: Document tab shows a UI shell but does not actually upload files (no Supabase Storage or S3). The `Document` model and DB are ready.
- **Email notifications**: No Resend integration. `Update`, `Expression` events don't send emails.
- **AI matching**: No algorithm — browse/filter is purely client-driven.
- **Benchmarking/analytics**: No dashboard for aggregate outcome data.
- **OAuth providers**: Only email/password credentials. Google/LinkedIn auth is not configured.
- **Company profile editing**: Corporate users can't edit their company profile (name, logo, website) after signup — only via the DB directly.
