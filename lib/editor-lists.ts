import "server-only";
import { query } from "./db";

export async function editorLists(locale: "en" | "ar") {
  const other = locale === "ar" ? "en" : "ar";
  const [cats, others] = await Promise.all([
    query<{ category: string }>("SELECT DISTINCT category FROM blog_posts WHERE locale = $1 AND category IS NOT NULL AND category <> '' ORDER BY category", [locale]),
    query<{ slug: string; title: string }>("SELECT slug, title FROM blog_posts WHERE locale = $1 ORDER BY published_at DESC", [other]),
  ]);
  return { categories: cats.map((c) => c.category), otherLangPosts: others };
}
