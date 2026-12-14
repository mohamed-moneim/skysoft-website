import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { query, queryOne } from "./db";
import { ALL_FIELDS } from "./content-defaults";
import type { Locale } from "./i18n";

export type CaseStudy = {
  id: number;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  image_url: string;
  link: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  slug: string;
  client_name: string | null;
  tech: string | null;
  challenge_en: string | null;
  challenge_ar: string | null;
  solution_en: string | null;
  solution_ar: string | null;
  results_en: string | null;
  results_ar: string | null;
  gallery: string[];
  is_sample?: boolean;
};

export type Testimonial = {
  id: number; name: string; role_en: string; role_ar: string; quote_en: string; quote_ar: string;
  avatar_url: string | null; rating: number; sort_order: number; is_published: boolean; is_sample?: boolean;
};
export type Client = { id: number; name: string; logo_url: string; website: string | null; sort_order: number; is_published: boolean; is_sample?: boolean };

export type BlogPost = {
  content_length?: number;
  id: number;
  locale: Locale;
  slug: string;
  title: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  author: string;
  published_at: string;
  status: "draft" | "published";
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  category: string | null;
  translation_slug: string | null;
  updated_at: string;
};

/**
 * Caching: database results are cached across requests and refreshed instantly
 * when an admin saves something (see revalidateSite() in lib/revalidate.ts).
 * Everything also refreshes at least hourly (so scheduled posts appear on time, and as a safety net).
 */
export const TAGS = { content: "content", cases: "case-studies", posts: "posts", proof: "proof", brief: "brief-options" } as const;
const HOUR = 3600;

const loadSettings = unstable_cache(
  async () => query<{ key: string; value_en: string; value_ar: string }>("SELECT key, value_en, value_ar FROM site_settings"),
  ["site-settings"],
  { tags: [TAGS.content], revalidate: HOUR }
);

/** All website content for one language, merged over the defaults. */
export const getContent = cache(async (locale: Locale) => {
  const map: Record<string, string> = {};
  for (const f of ALL_FIELDS) map[f.key] = locale === "ar" ? f.ar : f.en;
  try {
    for (const r of await loadSettings()) {
      const v = locale === "ar" ? r.value_ar : r.value_en;
      if (v && v.trim()) map[r.key] = v;
    }
  } catch (e) {
    console.error("Could not load site settings, using defaults", e);
  }
  return map;
});

export const getPublishedCaseStudies = unstable_cache(
  async (limit?: number) =>
    query<CaseStudy>(
      `SELECT * FROM case_studies WHERE is_published = true ORDER BY sort_order ASC, created_at DESC ${limit ? "LIMIT " + Number(limit) : ""}`
    ),
  ["case-studies-published"],
  { tags: [TAGS.cases], revalidate: HOUR }
);

const LIST_COLS = "id, locale, slug, title, excerpt, cover_image_url, cover_image_alt, author, published_at, status, category, updated_at, length(content_html) AS content_length";
const LIVE = "status = 'published' AND published_at <= CURRENT_DATE";

export const getPublishedPosts = unstable_cache(
  async (locale: Locale, limit?: number) =>
    query<BlogPost>(
      `SELECT ${LIST_COLS} FROM blog_posts WHERE locale = $1 AND ${LIVE} ORDER BY published_at DESC, id DESC ${limit ? "LIMIT " + Number(limit) : ""}`,
      [locale]
    ),
  ["posts-published"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

const loadPost = unstable_cache(
  async (locale: Locale, slug: string) => queryOne<BlogPost>(`SELECT * FROM blog_posts WHERE locale = $1 AND slug = $2 AND ${LIVE}`, [locale, slug]),
  ["post-by-slug"],
  { tags: [TAGS.posts], revalidate: HOUR }
);
export const getPublishedPost = cache((locale: Locale, slug: string) => loadPost(locale, slug));

export const getAllPublishedPostsForSitemap = unstable_cache(
  async () => query<{ locale: Locale; slug: string; updated_at: string }>(`SELECT locale, slug, updated_at FROM blog_posts WHERE ${LIVE}`),
  ["posts-sitemap"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

export const getPostsPage = unstable_cache(
  async (locale: Locale, page: number, category: string | null, perPage = 9) => {
    const offset = (Math.max(1, page) - 1) * perPage;
    const where = `locale = $1 AND ${LIVE} AND ($2::text IS NULL OR category = $2)`;
    const [posts, count] = await Promise.all([
      query<BlogPost>(`SELECT ${LIST_COLS} FROM blog_posts WHERE ${where} ORDER BY published_at DESC, id DESC LIMIT $3 OFFSET $4`, [locale, category, perPage, offset]),
      queryOne<{ n: string }>(`SELECT count(*)::text AS n FROM blog_posts WHERE ${where}`, [locale, category]),
    ]);
    return { posts, totalPages: Math.max(1, Math.ceil(Number(count?.n || 0) / perPage)) };
  },
  ["posts-page-v2"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

export const getCategories = unstable_cache(
  async (locale: Locale) =>
    (await query<{ category: string }>(`SELECT DISTINCT category FROM blog_posts WHERE locale = $1 AND ${LIVE} AND category IS NOT NULL AND category <> '' ORDER BY category`, [locale])).map((r) => r.category),
  ["post-categories"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

/** Exists-check for the "read in the other language" link. */
export const getLivePostSlugExists = unstable_cache(
  async (locale: Locale, slug: string) => !!(await queryOne(`SELECT 1 FROM blog_posts WHERE locale = $1 AND slug = $2 AND ${LIVE}`, [locale, slug])),
  ["post-exists"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

/** Admin preview: any status, not cached. */
export async function getPostById(id: number) {
  return queryOne<BlogPost>("SELECT * FROM blog_posts WHERE id = $1", [id]);
}

export const getCaseStudyBySlug = unstable_cache(
  async (slug: string) => queryOne<CaseStudy>("SELECT * FROM case_studies WHERE slug = $1 AND is_published = true", [slug]),
  ["case-study-by-slug"],
  { tags: [TAGS.cases], revalidate: HOUR }
);

export const getTestimonials = unstable_cache(
  async () => query<Testimonial>("SELECT * FROM testimonials WHERE is_published = true ORDER BY sort_order, id"),
  ["testimonials"],
  { tags: [TAGS.proof], revalidate: HOUR }
);

export const getClients = unstable_cache(
  async () => query<Client>("SELECT * FROM clients WHERE is_published = true ORDER BY sort_order, id"),
  ["clients"],
  { tags: [TAGS.proof], revalidate: HOUR }
);

/** Rough reading time: ~200 words per minute (works for Arabic and English). */
export function readingMinutes(htmlOrLength: string | number) {
  const words = typeof htmlOrLength === "number" ? htmlOrLength / 6.5 : htmlOrLength.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/* ---------------- "Start a project" form options ---------------- */
export type BriefKind = "service" | "budget" | "timeline";
export type BriefOption = { id: number; kind: BriefKind; value: string; label_en: string; label_ar: string; sort_order: number; is_active: boolean };

const loadBriefOptions = unstable_cache(
  async () => query<BriefOption>("SELECT * FROM brief_options ORDER BY kind, sort_order, id"),
  ["brief-options"],
  { tags: [TAGS.brief], revalidate: HOUR }
);

/** Active options for the public form, in one language. */
export async function getBriefOptions(locale: Locale) {
  let rows: BriefOption[] = [];
  try {
    rows = (await loadBriefOptions()).filter((o) => o.is_active);
  } catch (e) {
    console.error("Could not load project-form options", e);
  }
  const pick = (k: BriefKind) => rows.filter((o) => o.kind === k).map((o) => ({ value: o.value, label: locale === "ar" ? o.label_ar : o.label_en }));
  return { services: pick("service"), budgets: pick("budget"), timelines: pick("timeline") };
}

/** English labels for every option code (also inactive ones), for emails and the admin inbox. */
export async function getBriefLabels() {
  const rows = await loadBriefOptions().catch(() => [] as BriefOption[]);
  const map = (k: BriefKind) => Object.fromEntries(rows.filter((o) => o.kind === k).map((o) => [o.value, o.label_en]));
  return { services: map("service"), budget: map("budget"), timeline: map("timeline") };
}
