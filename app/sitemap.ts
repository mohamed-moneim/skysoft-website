import type { MetadataRoute } from "next";
import { getAllPublishedPostsForSitemap, getPublishedCaseStudies } from "@/lib/data";
import { locales, siteUrl } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = ["", "/services", "/case-studies", "/about", "/blog", "/contact", "/privacy"];
  const entries: MetadataRoute.Sitemap = pages.flatMap((p) =>
    locales.map((l) => ({
      url: `${base}/${l}${p}`,
      changeFrequency: p === "/blog" ? "daily" : "monthly",
      priority: p === "" ? 1 : 0.8,
      alternates: { languages: { en: `${base}/en${p}`, ar: `${base}/ar${p}` } },
    }))
  );
  try {
    for (const cs of await getPublishedCaseStudies()) {
      const p = `/case-studies/${encodeURIComponent(cs.slug)}`;
      for (const l of locales) entries.push({ url: `${base}/${l}${p}`, changeFrequency: "monthly", priority: 0.7, alternates: { languages: { en: `${base}/en${p}`, ar: `${base}/ar${p}` } } });
    }
  } catch {}
  try {
    const posts = await getAllPublishedPostsForSitemap();
    for (const post of posts) {
      entries.push({ url: `${base}/${post.locale}/blog/${encodeURIComponent(post.slug)}`, lastModified: new Date(post.updated_at), changeFrequency: "weekly", priority: 0.7 });
    }
  } catch {}
  return entries;
}
