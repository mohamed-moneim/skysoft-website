# Sky Soft — Website & Admin Panel

Bilingual (English / Arabic) company website built with **Next.js 16 (App Router)**, **Tailwind CSS 4** and **Neon Postgres**.

## Features

- **Public site** in English (`/en`) and Arabic (`/ar`, full RTL): Home, Services, Case Studies, About Us, Blog, Contact Us
- Visitors are sent to `/ar` or `/en` automatically based on their browser language; the choice is remembered
- **Floating WhatsApp button** (bottom-left) on every public page
- **Case studies**: title, description (EN + AR), image, optional link, order, show/hide
- **Blog**: separate articles per language, rich-text editor (saved as sanitized HTML), cover image, writer, date, draft/published, SEO title, meta description, keywords
- **SEO**: per-page titles & descriptions, canonical URLs, `hreflang`, Open Graph & Twitter cards, JSON-LD (Organization + BlogPosting), `sitemap.xml`, `robots.txt`
- **Case study pages**: each project has its own page (challenge, solution, results, technologies, screenshot gallery)
- **Social proof**: testimonials and a client-logo strip, managed from the admin panel (hidden until you add some)
- **Project brief form**: visitors pick the services they need, a budget range and a timeline
- **Blog**: categories, reading time, share buttons (WhatsApp, LinkedIn, Facebook, X), link between Arabic and English versions of an article, scheduled posts (future publish date)
- **SEO**: LocalBusiness data for Alexandria, FAQ rich results, case-study pages in the sitemap, optional Google Search Console verification, Google Analytics 4 / Vercel Analytics
- **Privacy policy** page (editable in both languages)
- **Admin panel** (`/admin`): dashboard, case studies, blog (with preview, autosave and "save & keep editing"), testimonials, client logos, media library, all website text (EN + AR), contact inbox, users
- **Roles**: *Admin* (everything) and *Editor* (blog articles and media only)
- Image uploads are auto-optimized (resized to max 1920px, converted to WebP) and stored on Vercel Blob, or in Postgres if Blob isn't configured
- **Fast**: database results are cached and refreshed instantly when you save in the admin panel
- **Email alerts** for every contact message + a confirmation email to the customer in their language (Resend)
- **Security**: login lockout after 5 failed attempts, contact-form rate limit (5/hour per IP) + optional Cloudflare Turnstile captcha, strict security headers (CSP, HSTS, frame protection)

## Sample (dummy) content

So the site looks complete from day one, the first deploy fills the database with sample content: 6 case studies with screenshot galleries, 6 testimonials, 8 fictional client logos, 6 blog articles (3 per language) and 3 example project requests in the inbox. Every sample row is flagged in the database (`is_sample`).

- **Remove it all:** Admin → Dashboard → **Remove all sample data** (one click). It is never re-added.
- **Keep and adapt an item:** just edit it — saving turns it into your own content, so it won't be removed.
- **Skip samples entirely:** set `SEED_SAMPLE_DATA=false` before the first deploy.

> Replace sample testimonials and client logos with real ones before launch — invented reviews can mislead customers.

The choices on the "Start a project" form (services, budget ranges, timelines) are also stored in the database and edited in **Admin → Project Form**.

## 1. Create the Neon database

1. Sign in at [neon.tech](https://neon.tech) and create a project.
2. Open **Connect**, choose the **pooled** connection, and copy the connection string.

## 2. Configure environment

```bash
cp .env.example .env
```

Fill in `DATABASE_URL`, `AUTH_SECRET` (run `openssl rand -base64 48`), `NEXT_PUBLIC_SITE_URL`, and the first admin's `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## 3. Install, migrate, run

```bash
npm install
npm run db:migrate      # creates tables + first admin + sample content (only if empty)
npm run dev             # http://localhost:3000  — admin at http://localhost:3000/admin
```

Use `npm run db:migrate -- --no-seed` to skip the sample case studies and articles.

Reset or add an admin from the terminal:

```bash
npm run create-admin -- admin@skysofteg.com "NewStrongPassword" "Your Name"
```

## 4. Optional features (recommended)

All of these are switched on just by adding environment variables (see `.env.example`):

| Feature | What to do | Variables |
|---|---|---|
| Email alerts | Create a free [Resend](https://resend.com) account, verify `skysofteg.com` (add the DNS records it shows), create an API key | `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_NOTIFY_EMAIL` |
| Image CDN | Vercel project → **Storage → Create → Blob**, connect it to the project | `BLOB_READ_WRITE_TOKEN` (added automatically) |
| Google Analytics | Create a GA4 property and copy the Measurement ID (`G-…`) | `NEXT_PUBLIC_GA_ID` |
| Google Search Console | Add your site in Search Console → HTML tag method → copy the `content` value; then submit `https://skysofteg.com/sitemap.xml` | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` |
| Vercel Analytics | Vercel project → **Analytics → Enable** (no variable needed) | — |
| Spam protection | [Cloudflare dashboard](https://dash.cloudflare.com) → **Turnstile → Add widget**, add your domain | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` |

After adding variables on Vercel, **redeploy**.

## 5. Deploy (Vercel recommended)

1. Push this folder to a GitHub repository and import it in Vercel.
2. Add the same environment variables (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`).
3. Database updates run automatically on every deploy (`npm run build` runs the migration first). The first admin is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if they are set in Vercel. (from your computer with the production `DATABASE_URL`).
4. Point `skysofteg.com` to Vercel and set `NEXT_PUBLIC_SITE_URL=https://skysofteg.com`.

## Project structure

```
app/(site)/[locale]/     public pages (en / ar)
app/(admin)/admin/       admin panel + server actions (actions.ts)
app/api/                 image upload & media serving
components/site/         header, footer, WhatsApp button, sections
components/admin/        forms, rich-text editor, image picker
lib/content-defaults.ts  every editable text key with its default EN/AR text
lib/i18n.ts              UI translations (buttons, labels, navigation)
db/schema.sql            database schema
scripts/                 migrate & create-admin
proxy.ts                 language redirect + admin route protection
```

### Adding more editable text
Add a field to `lib/content-defaults.ts` — it appears automatically in **Admin → Website Content** — then use `c.your_key` in a page.

### Images
Uploaded images live in the `media` table. Neon's free tier has 0.5 GB of storage, which is plenty for a company site; if you later upload many large images, switch `app/api/admin/upload/route.ts` to Vercel Blob or S3.
