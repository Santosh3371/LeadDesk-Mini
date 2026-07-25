# LeadDesk Mini

A mini lead management app: a public landing page with a lead capture form, and
a password-protected admin dashboard to review, search, and update leads.

## Overview

- Visitors submit a lead through a validated form on the landing page.
- Leads are stored in MongoDB with a default status of `New`.
- Admins sign in with an email/password account (bcrypt-hashed, stored in
  MongoDB) and manage leads from a protected dashboard: search, and update
  status to `Contacted` or `Closed`.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4 |
| Database | MongoDB |
| ORM | Mongoose |
| Auth | Custom email/password auth — bcrypt hashing + signed session cookie |

## Project structure

```
app/
  page.tsx                    Landing page (lead capture form)
  login/page.tsx               Admin login (/login)
  admin/page.tsx                Admin dashboard (/admin) — protected
  api/
    leads/route.ts              POST create lead (public) / GET list leads (admin)
    leads/[id]/route.ts          PATCH update lead status (admin)
    admin/login/route.ts         POST admin sign-in
    admin/logout/route.ts        POST admin sign-out
components/                      Reusable UI components
  admin/                          Admin-only components (dashboard, login form, status select)
lib/
  db.ts                        Mongoose connection (cached across requests)
  validation.ts                 Shared client + server lead form validation
  auth.ts                       Session token signing/verification (pure, no DB — safe for proxy.ts)
  adminSession.ts                Server-only session lookup + credential verification (DB-aware)
models/
  Lead.ts                       Mongoose schema for a lead
  Admin.ts                      Mongoose schema for an admin account
types/lead.ts                    Shared TypeScript types
proxy.ts                        Redirects unauthenticated visitors away from /admin and /login
scripts/
  seed-admin.cjs                 One-time script to create/update the admin account
  dns-preload.cjs                 Local-only DNS workaround (see below)
```

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Copy the example file and fill in real values:

```bash
cp .env.local.example .env.local
```

| Variable | Used by | Description |
| --- | --- | --- |
| `MONGODB_URI` | app + seed script | MongoDB connection string (e.g. a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster). |
| `ADMIN_SESSION_SECRET` | app | Long random string used to sign the admin session cookie. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `ADMIN_EMAIL` | seed script only | Email for the admin account to create. Not read by the running app. |
| `ADMIN_PASSWORD` | seed script only | Plaintext password, hashed once at seed time and then discarded. Not read by the running app. |
| `DNS_SERVERS` | optional, local dev only | Comma-separated DNS servers (e.g. `8.8.8.8,1.1.1.1`). Only needed if you hit `querySrv ECONNREFUSED` connecting to MongoDB Atlas — common on Windows when Node can't detect your system's DNS servers. Has no effect if unset, and no effect on Vercel. |

`.env.local` is gitignored — none of these ever get committed.

### 3. Create the admin account

The app authenticates against a real `Admin` document in MongoDB — there are
no hardcoded credentials in the code. Create (or update) the account with:

```bash
npm run seed:admin
```

This reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`, bcrypt-hashes
the password, and upserts the account into MongoDB. It's safe to re-run
(e.g. to rotate the password) — it always matches on email and overwrites
the hash.

### 4. Run locally

```bash
npm run dev
```

- Landing page: [http://localhost:3000](http://localhost:3000)
- Admin login: [http://localhost:3000/login](http://localhost:3000/login)
- Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin) (redirects to `/login` until you sign in)

## Demo credentials

For evaluation, the following account was seeded into the connected database:

- **Email:** `admin@leaddeskmini.com`
- **Password:** `leaddesk2026`

## Authentication

### Login flow

1. The visitor submits email + password from `/login` (`components/admin/LoginForm.tsx`).
2. `POST /api/admin/login` looks up the `Admin` document by email and compares
   the submitted password against the stored bcrypt hash.
3. On success, the server issues a signed, `httpOnly` session cookie and the
   client is redirected to `/admin`. On failure, a single generic "Invalid
   email or password" error is returned either way — the response never
   reveals whether an email is registered.

### Password hashing

Passwords are hashed with **bcrypt** (`bcryptjs`, 10 salt rounds) before being
stored. The plaintext password is never persisted — it only exists transiently
in memory during sign-in (for comparison) and during seeding (to compute the
hash). `models/Admin.ts` stores `passwordHash` only.

### Session / token handling

Sessions use a signed, stateless cookie — no server-side session table:

- `lib/auth.ts` builds a token as `<base64url(JSON payload)>.<HMAC-SHA256 signature>`.
  The payload holds the admin's email and an expiry timestamp; the signature
  is computed with `ADMIN_SESSION_SECRET`, so a token can't be forged or
  tampered with without that secret.
- The cookie (`admin_session`) is `httpOnly`, `sameSite=lax`, and `secure` in
  production, with a 7-day expiry — this is what makes the session persist
  across browser restarts without any client-side storage.
- Verifying a token checks the signature (timing-safe comparison) and the
  expiry; a tampered or expired token is rejected.

### Route protection

Two layers, per Next.js's own guidance not to rely on middleware alone:

1. **`proxy.ts`** (Next 16's middleware) runs on every request to `/admin/:path*`
   and `/login`, redirecting unauthenticated visitors to `/login` and
   redirecting already-authenticated visitors away from `/login` to `/admin`.
2. **Each protected Server Component and API route independently re-checks**
   the session via `getAdminSession()` (`lib/adminSession.ts`) before doing
   any work — `/admin` (page), `GET /api/leads`, and `PATCH /api/leads/[id]`
   all return a redirect or `401` if the session is missing or invalid, even
   if `proxy.ts` were ever misconfigured or bypassed.

The lead-creation endpoint (`POST /api/leads`) is intentionally public — it's
the landing page's submission endpoint.

## Data model

### Lead (`models/Lead.ts`)

| Field | Type | Purpose |
| --- | --- | --- |
| `name` | `String` | The lead's name, as entered on the landing page form. |
| `email` | `String` | The lead's contact email, used to reach back out. Stored lowercased/trimmed. |
| `budget` | `String` | Free-text budget range the lead provided, giving sales context on deal size before contact. |
| `message` | `String` | The lead's project description / inquiry details. |
| `status` | `"New" \| "Contacted" \| "Closed"` | Where this lead is in the follow-up pipeline. Defaults to `New` on creation; updated by an admin from the dashboard. |
| `createdAt` | `Date` | When the lead was submitted — powers the "newest first" sort and the "Submitted" column in the dashboard. |

### Admin (`models/Admin.ts`)

| Field | Type | Purpose |
| --- | --- | --- |
| `email` | `String` (unique) | The admin's login identifier. |
| `passwordHash` | `String` | Bcrypt hash of the admin's password — the only credential ever persisted. |
| `createdAt` | `Date` | When the admin account was created. |

## Deployment (Vercel)

1. Push this project to a Git repository and import it in [Vercel](https://vercel.com/new).
2. In the Vercel project's **Settings → Environment Variables**, add
   `MONGODB_URI` and `ADMIN_SESSION_SECRET`. (`ADMIN_EMAIL`/`ADMIN_PASSWORD`
   are not needed at runtime — they're only used locally, once, to seed the
   account.)
3. Make sure your MongoDB Atlas cluster's network access allows connections
   from anywhere (`0.0.0.0/0`), since Vercel's serverless functions don't
   have a fixed IP.
4. Before (or after) the first deploy, run `npm run seed:admin` locally with
   `MONGODB_URI` pointed at the **same** database Vercel will use, so the
   admin account exists in production too.
5. Deploy. The app relies only on the database and signed cookies — nothing
   is read from local browser state, so it works correctly from a completely
   fresh browser:
   - Landing page: `https://your-domain.vercel.app`
   - Admin login: `https://your-domain.vercel.app/login`
   - Admin dashboard: `https://your-domain.vercel.app/admin`

### "querySrv ECONNREFUSED ... mongodb.net" on startup

This means Node can't resolve your MongoDB Atlas connection string's DNS
record — common on Windows when multiple network adapters (VPNs, virtual
adapters) confuse Node's DNS resolver. Add this to `.env.local`:

```
DNS_SERVERS=8.8.8.8,1.1.1.1
```

This only affects this app's own DNS lookups, not your system settings, and
has no effect when unset (e.g. on Vercel, where this issue doesn't occur).

## Walkthrough guide

The flow below is what a short demo/Loom recording should cover, start to
finish, in one browser session:

1. Open the landing page (`/`) — splash, then the User/Admin choice screen.
2. Choose **User**, fill out and submit the lead form.
3. Choose **Admin** (or navigate to `/login`) and sign in with the demo
   credentials above.
4. Land on `/admin` and locate the lead just submitted (optionally use the
   search box).
5. Change its status (e.g. `New` → `Contacted`).
6. Refresh the page — the updated status is still there, confirming it was
   persisted to MongoDB rather than just held in local component state.
