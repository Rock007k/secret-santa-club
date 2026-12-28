# The Secret Santa Club

**Tagline:** *Make a wish. Spread some magic.*

A multi-event Christmas Secret Santa platform built with **Next.js (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS v4**, **Framer Motion**, **Supabase PostgreSQL & Storage**, **ExcelJS**, and **jsPDF**.

---

## Key Features

- **Multi-Event Platform:** Anyone can create an event with custom dates, currency, budget range, submission deadline, and welcome message.
- **Passwordless Participant Identity:** Guests join using only a display name and festive avatar. Cryptographic tokens are hashed server-side and stored in `HttpOnly` cookies, with personal continuation links for cross-device recovery.
- **Personal & Public Wishlists:** Unlimited wishes with image uploads (Supabase Storage), product links, categories, estimated prices, Must Have / Nice to Have priorities, reordering, confetti celebrations, and WhatsApp sharing.
- **Shared Celebration Dashboard:** Live countdown timer, Grid & List views, instant participant/gift search, category filtering, activity feed, and holiday music-box controls.
- **The Magical Wish Cloud (`/e/[slug]/wish-cloud`):** Full-screen winter sky where every submitted wish floats as an interactive snowflake—hover or tap to reveal whose wish it is, click for full gift details, pause/resume/reset, filter by category, and respect `prefers-reduced-motion`.
- **Automatic Secret Santa Draw:** Server-side cryptographically randomized bipartite derangement algorithm supporting custom exclusion rules, zero self-matches, protected pairings, controlled identity reveal, and draw reset.
- **Admin Console:** Participant management, wishlist moderation with audit logs, event configuration, analytics, and Excel (`.xlsx`) / PDF (`.pdf`) exports.

---

## Environment Configuration

Copy `.env.example` to `.env.local` and configure your environment variables:

```env
# Recommended for 100% Free Vercel Deploy: Vercel Postgres / Neon (auto-injected by Vercel Storage)
POSTGRES_URL=
# Optional for Vercel Blob uploads (falls back to safe inline images if omitted)
BLOB_READ_WRITE_TOKEN=

# Or use Supabase instead:
# NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

NEXT_PUBLIC_APP_URL=http://localhost:3000
EVENT_SLUG=friends-christmas-2026
HOST_PIN=2512
RATE_LIMIT_SECRET=replace-with-a-random-32-byte-secret

# Set to "true" ONLY for local preview/testing without Postgres or Supabase credentials
LOCAL_DEV_MODE=false
```

> **Security Note:** Never expose database URLs or `SUPABASE_SERVICE_ROLE_KEY` in client components or commit `.env.local` to source control.

---

## Supabase Database & Storage Setup

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute the migration scripts in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_storage_and_rls.sql`
   *(Alternatively, push with the Supabase CLI via `supabase db push`.)*
3. Confirm in **Storage** that the public `gift-images` bucket was created (max 5 MB, JPEG/PNG/WebP/GIF allowed).
4. *(Optional development seed)* Run `supabase/seed.sql` only in development environments if you want a sample public event.

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If you want to preview and test locally before connecting Supabase, create `.env.local` with `LOCAL_DEV_MODE=true` (data is persisted locally in `.local-data/store.json` and images in `public/uploads/`). Keep `LOCAL_DEV_MODE=false` in production so Supabase PostgreSQL and Supabase Storage are used.

---

## Automated Tests & Build Verification

```bash
# Typecheck
npm run typecheck

# Unit & Algorithm Tests (Secret Santa derangement, security, validation, XLSX/PDF exports)
npm test

# Production Build
npm run build

# End-to-End Playwright Suite
npm run test:e2e
```

---

## Free Vercel + Vercel DB Deployment Instructions

You can host **The Secret Santa Club** completely free on Vercel's **Hobby** tier with a free **Vercel Postgres (Neon)** database. No manual SQL migrations are needed—the app creates its Postgres tables automatically on the first request (`ensureSchema()`).

1. **Login & Deploy directly from terminal** (or push to GitHub and import in Vercel):
   ```bash
   npx vercel login
   npx vercel --prod
   ```
2. **Attach a Free Vercel DB:**
   - Open your project in the **Vercel Dashboard** → **Storage** tab → **Create Database** → select **Neon** (Serverless Postgres, Free Hobby tier).
   - Connect it to your project (Vercel automatically injects `POSTGRES_URL` / `DATABASE_URL`).
   - *(Optional)* Add a **Vercel Blob** store (`BLOB_READ_WRITE_TOKEN`) for image uploads; without it, uploaded gift images still work via safe inline `data:image/*;base64` storage up to 1 MB.
3. **Set remaining environment variables** in Vercel Project Settings (**Environment Variables**):
   - `EVENT_SLUG=friends-christmas-2026`
   - `HOST_PIN=2512` (or your preferred host PIN)
   - `RATE_LIMIT_SECRET` (random 32-byte hex string)
   - `LOCAL_DEV_MODE=false`
   - `NEXT_PUBLIC_APP_URL` (your production `https://your-app.vercel.app` URL)
4. **Redeploy** (`npx vercel --prod`) so the new environment variables take effect. Verify `/api/health` returns `"mode": "vercel_postgres"`.

### Alternative: Deploying with Supabase

If using Supabase instead of Vercel Postgres, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel Project Settings instead of `POSTGRES_URL`, and apply the SQL scripts in `supabase/migrations/`.
