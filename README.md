# LeadDesk Mini

A mini lead management app: a public landing page with a lead capture form,
and a password-protected admin dashboard to review and update leads.

Built with Next.js (App Router), React, Tailwind CSS, MongoDB, and Mongoose.

## Project structure

```
app/
  page.tsx                 Landing page (lead capture form)
  admin/
    login/page.tsx         Admin login
    page.tsx                Admin dashboard (list, search, status update)
  api/
    leads/route.ts          POST create lead (public) / GET list leads (admin)
    leads/[id]/route.ts      PATCH update lead status (admin)
    admin/login/route.ts     POST admin sign-in
    admin/logout/route.ts    POST admin sign-out
components/                 Reusable UI components
  admin/                     Admin-only components
lib/
  db.ts                     Mongoose connection (cached across requests)
  validation.ts             Shared client + server lead form validation
  auth.ts                   Session token signing/verification, password check
  adminSession.ts            Server-only "is the caller an authenticated admin?" check
models/Lead.ts               Mongoose schema for a lead
types/lead.ts                 Shared TypeScript types
proxy.ts                     Redirects unauthenticated visitors away from /admin
```

## 1. Set up environment variables

Copy the example file and fill in real values:

```bash
cp .env.local.example .env.local
```

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (e.g. from a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster). |
| `ADMIN_PASSWORD` | Password required to sign in at `/admin/login`. |
| `ADMIN_SESSION_SECRET` | Long random string used to sign the admin session cookie. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |

`.env.local` is gitignored — these values never get committed.

### "querySrv ECONNREFUSED ... mongodb.net" on startup

This means Node can't resolve your MongoDB Atlas connection string's DNS
record — common on Windows when multiple network adapters (VPNs, virtual
adapters) confuse Node's DNS resolver. Add this to `.env.local`:

```
DNS_SERVERS=8.8.8.8,1.1.1.1
```

This only affects this app's own DNS lookups, not your system settings, and
has no effect when unset (e.g. on Vercel, where this issue doesn't occur).

## 2. Run locally

```bash
npm install
npm run dev
```

- Landing page: [http://localhost:3000](http://localhost:3000)
- Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin) (redirects to `/admin/login` until you sign in)

## 3. Deploy on Vercel

1. Push this project to a Git repository and import it in [Vercel](https://vercel.com/new).
2. In the Vercel project's **Settings → Environment Variables**, add `MONGODB_URI`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
3. Make sure your MongoDB Atlas cluster's network access allows connections from anywhere (`0.0.0.0/0`), since Vercel's serverless functions don't have a fixed IP.
4. Deploy. After it finishes:
   - Landing page: `https://your-domain.vercel.app`
   - Admin dashboard: `https://your-domain.vercel.app/admin`
