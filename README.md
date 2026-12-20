# Jay Modi — Portfolio & Admin Studio

Interactive personal portfolio website with a **Vercel-style Projects dashboard**, **Supabase-backed CMS backend**, and a password-protected **`/admin` Studio** where every text field, section toggle, SEO setting, resume PDF, and image can be edited live. Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Resend**, and **Supabase REST/Storage APIs** (zero extra database SDK dependencies).

Live Site: [jaymodi993.vercel.app](https://jaymodi993.vercel.app) · Repository: [github.com/jaymodi993/jay-portfolio-v1](https://github.com/jaymodi993/jay-portfolio-v1)

![Next.js](https://img.shields.io/badge/Next.js-14.2.18-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=020617)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?logo=supabase&logoColor=020617)

---

## Highlights

### Public Portfolio (`/`)
- **Interactive Hero & Terminal Card** — Rotating typing phrases (reduced-motion aware), 3D tilt card, one-click copy-email pill, and clickable CLI command tabs (`$ whoami`, `$ stack`, `$ certs`, `$ contact`).
- **Command Palette (`Ctrl+K` / `Cmd+K`)** — Quick launcher to jump to sections, open live projects, copy email, download Resume PDF, or open `/admin`.
- **Vercel-Style Projects Section** — Search bar, deployment status filter (`Production`, `Preview`, `Building`, `Archived`), category pills, **Grid / List toggle**, live status dots, domain chips with copy button, Git branch + commit message + updated label, preview frame/screenshots, featured star badges, and detail modal.
- **Enhanced QA Lab (Bug Report Builder)** — One-click scenario presets (`Checkout 500`, `UI Overlap`, `API Auth`), **Markdown / Plain Text** format toggle, live character & step counters, clipboard copy with error feedback, and `.md` / `.txt` download.
- **Dynamic Sections** — Skills Marquee, About with quick facts & animated counters, Services, Skills Matrix (`Core` / `Working` / `Basics`), Experience Accordion, Certificates & Awards Lightbox, and Contact Form (sends via Resend **and** saves every submission to the Admin Inbox).

### Full Admin Studio (`/admin`)
- **Password-Protected Auth** — Signed HMAC-SHA256 HTTP-only session cookie (`ADMIN_PASSWORD` + optional `ADMIN_SESSION_SECRET`), timing-safe password check, and per-IP login rate limiting.
- **Supabase Postgres + Storage Backend** — Persists all edits and uploaded images/PDFs live on Netlify/Vercel, with an automatic **local fallback** (`data/portfolio-content.json` + `public/uploads/`) for zero-setup testing before Supabase keys are added.
- **Edit Every Single Detail**:
  - **Overview** — Content counts, integration health checks, Export/Import JSON backup, Reset to Defaults.
  - **Projects (Vercel Manager)** — Search, status filter, Grid/List toggle, slide-over editor, screenshot upload, branch/commit/domain/status/featured/tech/highlights, duplicate, reorder, delete.
  - **Profile & Hero** — Name, role, tagline, bio paragraphs, typing phrases, terminal outputs, **upload profile photo**, **upload Resume PDF**, social links.
  - **Experience / Skills / Services & Facts / Certificates** — Full CRUD + reordering + auto-detected certificate image dimensions.
  - **QA Lab & Layout** — Edit headings, intros, CTAs, footer note, default bug report template, and toggle section visibility live.
  - **SEO & Schema** — Meta tags, keywords, canonical URL, Open Graph card text, and JSON-LD structured data.
  - **Media Library** — Drag-and-drop multi-file uploader, copy URL, delete assets.
  - **Inbox** — Read every contact form submission, filter (`unread` / `read` / `replied`), reply via `mailto:`, or delete.
- **Live Updates** — Uses `force-dynamic` + `revalidatePath` so changes saved in `/admin` appear immediately on `/`, metadata, `/opengraph-image`, `/icon`, `/manifest.webmanifest`, `/robots.txt`, and `/sitemap.xml`.

---

## Setup Guide

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | **For `/admin`** | Strong password used to sign in to Admin Studio |
| `ADMIN_SESSION_SECRET` | Optional | Separate HMAC secret for signing session cookies |
| `SUPABASE_URL` | **For live persistence** | Your Supabase project URL (`https://<ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **For live persistence** | Server-side key for writes & Storage uploads (keep secret!) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Read-only anon key used by Edge OG/icon generators |
| `RESEND_API_KEY` | Optional | Resend API key for contact email notifications |
| `CONTACT_TO_EMAIL` | Optional | Destination email for contact form notifications |
| `CONTACT_FROM_EMAIL` | Optional | Verified sender (default: `Portfolio <onboarding@resend.dev>`) |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical URL (default: `https://jaymodi993.vercel.app`) |
| `GOOGLE_SITE_VERIFICATION` | Optional | Google Search Console verification meta tag |

### 3. Set up Supabase (one-time)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   - Creates `public.portfolio_content` (with public read RLS for `id = 'main'`).
   - Creates `public.contact_messages` (locked to server-side service role).
   - Creates public Storage bucket `portfolio-media` (JPG, PNG, WEBP, GIF, PDF up to 10MB).
3. Copy **Project URL**, **service_role key**, and **anon key** into `.env.local` (and your Netlify/Vercel env vars).

### 4. Run locally

```bash
npm run dev
```

- Portfolio: [http://localhost:3000](http://localhost:3000)
- Admin Studio: [http://localhost:3000/admin](http://localhost:3000/admin)

> **Without Supabase keys:** Everything still works locally via `data/portfolio-content.json`, `data/messages.json`, and `public/uploads/`. On serverless hosts (Netlify/Vercel), configure Supabase so edits persist permanently.

---

## API Routes

All `/api/admin/*` endpoints (except `login`/`logout`) require a valid signed admin session cookie:

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/admin/login` | `POST` | Verify `ADMIN_PASSWORD` and issue HTTP-only cookie |
| `/api/admin/logout` | `POST` | Clear admin session cookie |
| `/api/admin/content` | `GET`, `PUT` | Read or save full `SiteData` JSON and revalidate pages |
| `/api/admin/reset` | `POST` | Reset site content back to defaults |
| `/api/admin/upload` | `POST` | Upload image or PDF to Supabase Storage / `public/uploads/` |
| `/api/admin/media` | `GET`, `DELETE` | List or delete uploaded media assets |
| `/api/admin/messages` | `GET`, `PATCH`, `DELETE` | Read, update status, or delete contact inbox messages |

---

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npx tsc --noEmit     # TypeScript check
```

---

## Security Notes

- Security headers configured in `next.config.mjs` (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `Permissions-Policy`, `poweredByHeader: false`).
- `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` are strictly server-side and never sent to the browser.
- Admin login uses timing-safe SHA-256 comparison (`crypto.timingSafeEqual`), HMAC-SHA256 cookies, and per-IP rate limiting.
- `robots.txt` disallows crawling `/admin` and `/api/admin`.
- Contact form validates length/format on both client & server, escapes HTML in email bodies, and strips `\r\n` from email subjects.

---

## Notes

- Upload your real CV through **Admin Studio → Profile & Hero → Resume PDF** (or add `public/resume.pdf`).
- Both `src/app/icon.tsx` and `src/app/opengraph-image.tsx` run on the Edge runtime to avoid the Windows `@vercel/og` `ERR_INVALID_URL` bug in Next.js `14.2.18`.
- `npm install` flags `next@14.2.18` with a security advisory — upgrade Next.js when convenient.

---

## Contact

- **Email:** [jaymodi993@gmail.com](mailto:jaymodi993@gmail.com)
- **LinkedIn:** [linkedin.com/in/jaymodi993](https://www.linkedin.com/in/jaymodi993)
- **Instagram:** [instagram.com/jaymodi993](https://www.instagram.com/jaymodi993)
- **GitHub:** [github.com/jaymodi993](https://github.com/jaymodi993)
