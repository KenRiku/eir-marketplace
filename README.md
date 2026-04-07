# 🍪 EIR Marketplace

A two-sided marketplace matching vetted ex-founders with Fortune 500 companies seeking short-term (3–6 month) Entrepreneurs-in-Residence for internal innovation projects.

## What It Does

- **Founders** create detailed profiles showcasing startup experience, sector expertise, and availability
- **Corporate innovation leads** post structured project briefs with requirements, timelines, and budgets
- **Both sides** browse and filter each other — founders discover projects, companies discover talent
- **Expression of interest** — founders apply to projects; companies accept/decline
- **Placement workspace** — milestone tracking, weekly status updates, and document sharing for active engagements
- **Admin panel** — internal tool to review, approve, and manage the marketplace

## Design

Refined luxury aesthetic — navy, cream, and emerald green palette with Playfair Display serif headings and DM Sans body text. Designed to feel premium to Fortune 500 buyers.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL via Neon |
| Auth | NextAuth v5 (beta) with JWT sessions |
| ORM | Prisma 7 |
| Styling | Tailwind CSS |
| Components | Custom (Radix UI primitives) |

## Running Locally

### Prerequisites
- Node.js 18+
- A [Neon](https://neon.tech) PostgreSQL database (free tier available)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Fill in your .env.local:
#    - DATABASE_URL: your Neon connection string
#    - AUTH_SECRET: run `openssl rand -base64 32` to generate
#    - NEXTAUTH_URL: http://localhost:3000 for local dev

# 4. Push the schema to your database
npx prisma migrate dev

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

1. **Push to GitHub** and connect your repo to Vercel
2. **Set environment variables** in Vercel dashboard:
   - `DATABASE_URL` — your Neon production connection string
   - `AUTH_SECRET` — a secure random string
   - `NEXTAUTH_URL` — your production domain (e.g. `https://eir-marketplace.com`)
3. **Run migrations** against your production DB:
   ```bash
   DATABASE_URL="your-production-url" npx prisma migrate deploy
   ```
4. Deploy — Vercel auto-runs `npm run build` which includes `prisma generate`

## Account Roles

| Role | Access |
|------|--------|
| `FOUNDER` | Create profile, browse projects, express interest, access placement workspace |
| `CORPORATE` | Post projects, browse founders, manage expressions, access placement workspace |
| `ADMIN` | Full access to all users, projects, and placements |

To create an admin account, register normally and then update the user's role directly in the database:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```
