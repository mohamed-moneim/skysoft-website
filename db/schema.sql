-- Sky Soft database schema (PostgreSQL / Neon)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL DEFAULT 'Admin',
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Editable website content. One row per key, with an English and an Arabic value.
CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value_en   TEXT NOT NULL DEFAULT '',
  value_ar   TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Uploaded images are stored in the database and served from /api/media/:id
CREATE TABLE IF NOT EXISTS media (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename   TEXT NOT NULL,
  mime_type  TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  data       BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS case_studies (
  id             SERIAL PRIMARY KEY,
  title_en       TEXT NOT NULL,
  title_ar       TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  image_url      TEXT NOT NULL,
  link           TEXT,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  is_published   BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Blog posts: each post belongs to ONE language, so Arabic and English articles are independent.
CREATE TABLE IF NOT EXISTS blog_posts (
  id              SERIAL PRIMARY KEY,
  locale          TEXT NOT NULL CHECK (locale IN ('en', 'ar')),
  slug            TEXT NOT NULL,
  title           TEXT NOT NULL,
  excerpt         TEXT NOT NULL DEFAULT '',
  content_html    TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT,
  cover_image_alt TEXT,
  author          TEXT NOT NULL,
  published_at    DATE NOT NULL DEFAULT CURRENT_DATE,
  status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  seo_title       TEXT,
  seo_description TEXT,
  seo_keywords    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (locale, slug)
);
CREATE INDEX IF NOT EXISTS blog_posts_listing_idx ON blog_posts (locale, status, published_at DESC);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT,
  message    TEXT NOT NULL,
  locale     TEXT NOT NULL DEFAULT 'en',
  is_read    BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Used for login lockout and contact-form rate limiting
CREATE TABLE IF NOT EXISTS rate_limits (
  id         BIGSERIAL PRIMARY KEY,
  key        TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_limits_key_idx ON rate_limits (key, created_at);

-- ============ v2 additions (safe to run repeatedly) ============

-- Admin roles: 'admin' (everything) or 'editor' (blog + media only)
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';

-- Case study detail pages
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS client_name TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS tech TEXT;              -- comma separated, e.g. "Next.js, Flutter"
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS challenge_en TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS challenge_ar TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS solution_en TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS solution_ar TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS results_en TEXT;        -- one result per line
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS results_ar TEXT;
ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS gallery JSONB NOT NULL DEFAULT '[]'::jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS case_studies_slug_idx ON case_studies (slug);

CREATE TABLE IF NOT EXISTS testimonials (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  role_en      TEXT NOT NULL DEFAULT '',
  role_ar      TEXT NOT NULL DEFAULT '',
  quote_en     TEXT NOT NULL,
  quote_ar     TEXT NOT NULL,
  avatar_url   TEXT,
  rating       INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clients (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  logo_url     TEXT NOT NULL,
  website      TEXT,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Blog: categories and an optional link to the same article in the other language
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS translation_slug TEXT;

-- Project brief fields on the contact form
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS company TEXT;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS services TEXT;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS budget TEXT;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS timeline TEXT;

-- ============ v3: sample-data flags + dynamic project-form options ============
ALTER TABLE case_studies     ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE blog_posts       ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE testimonials     ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE clients          ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT false;

-- Options shown on the "Start a project" form (editable in Admin → Project Form)
CREATE TABLE IF NOT EXISTS brief_options (
  id         SERIAL PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN ('service', 'budget', 'timeline')),
  value      TEXT NOT NULL,           -- stable code stored with each message, e.g. "android"
  label_en   TEXT NOT NULL,
  label_ar   TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active  BOOLEAN NOT NULL DEFAULT true,
  UNIQUE (kind, value)
);
