import "server-only";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { queryOne } from "./db";

const MAX_WIDTH = 1920;

/**
 * Optimizes an uploaded image (auto-rotate, max 1920px wide, WebP) and stores it.
 * - If BLOB_READ_WRITE_TOKEN is set → Vercel Blob (served from a fast CDN)
 * - Otherwise → the `media` table in Postgres, served from /api/media/:id
 */
export async function storeImage(input: Buffer, mime: string, filename: string) {
  let data = input;
  let type = mime;
  // Animated GIFs are kept as-is; everything else is converted to WebP.
  if (mime !== "image/gif") {
    data = await sharp(input, { failOn: "none" })
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    type = "image/webp";
  }
  const base = filename.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-").slice(0, 60) || "image";
  const ext = type === "image/webp" ? "webp" : "gif";

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${randomUUID()}-${base}.${ext}`, data, { access: "public", contentType: type });
    return { url: blob.url, bytes: data.length };
  }

  const row = await queryOne<{ id: string }>(
    "INSERT INTO media (filename, mime_type, size_bytes, data) VALUES ($1, $2, $3, $4) RETURNING id",
    [`${base}.${ext}`, type, data.length, data]
  );
  return { url: `/api/media/${row!.id}`, bytes: data.length };
}
