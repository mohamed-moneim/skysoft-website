import "server-only";
import { query, queryOne } from "./db";

export type MediaItem = { url: string; name: string; bytes: number; created_at: string; used: boolean };

/** True if the image URL is referenced anywhere on the site. */
export async function isMediaUsed(url: string) {
  if (!url) return false;
  const like = `%${url}%`;
  const row = await queryOne<{ used: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM case_studies WHERE image_url = $1 OR gallery::text LIKE $2)
         OR EXISTS (SELECT 1 FROM blog_posts WHERE cover_image_url = $1 OR content_html LIKE $2)
         OR EXISTS (SELECT 1 FROM testimonials WHERE avatar_url = $1)
         OR EXISTS (SELECT 1 FROM clients WHERE logo_url = $1)
         OR EXISTS (SELECT 1 FROM site_settings WHERE value_en LIKE $2 OR value_ar LIKE $2) AS used`,
    [url, like]
  );
  return !!row?.used;
}

/** All uploaded images (database + Vercel Blob), newest first, with a "used on the site" flag. */
export async function listMedia(): Promise<MediaItem[]> {
  const items: Omit<MediaItem, "used">[] = (
    await query<{ id: string; filename: string; size_bytes: number; created_at: Date }>(
      "SELECT id, filename, size_bytes, created_at FROM media ORDER BY created_at DESC LIMIT 500"
    )
  ).map((m) => ({ url: `/api/media/${m.id}`, name: m.filename, bytes: m.size_bytes, created_at: new Date(m.created_at).toISOString() }));

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { list } = await import("@vercel/blob");
      const { blobs } = await list({ prefix: "uploads/", limit: 500 });
      for (const b of blobs) items.push({ url: b.url, name: b.pathname.replace("uploads/", ""), bytes: b.size, created_at: new Date(b.uploadedAt).toISOString() });
    } catch (e) {
      console.error("Could not list Vercel Blob files", e);
    }
  }
  items.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return Promise.all(items.map(async (m) => ({ ...m, used: await isMediaUsed(m.url) })));
}
