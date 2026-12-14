"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/revalidate";
import { createSession, destroySession, requireAdmin, requireFullAdmin } from "@/lib/auth";
import { query, queryOne, getPool } from "@/lib/db";
import { cleanArticleHtml, stripHtml } from "@/lib/sanitize";
import { ALL_FIELDS } from "@/lib/content-defaults";
import { makeSlug } from "@/lib/slug";
import { clearHits, countHits, getClientIp, recordHit } from "@/lib/security";
import { isMediaUsed } from "@/lib/media";

export type FormState = { error?: string; ok?: string } | null;

const str = (f: FormData, k: string, max = 10_000) => String(f.get(k) ?? "").trim().slice(0, max);

function safeUrl(u: string) {
  if (!u) return "";
  if (u.startsWith("/")) return u;
  try {
    const url = new URL(u);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

/* ---------------- Auth ---------------- */
export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");

  // Lockout: 5 failed attempts per account, or 20 per IP, within 15 minutes.
  const ip = await getClientIp();
  const [byEmail, byIp] = await Promise.all([countHits(`login:${email}`, 15), countHits(`login-ip:${ip}`, 15)]);
  if (byEmail >= 5 || byIp >= 20) return { error: "Too many failed attempts. Please wait 15 minutes and try again." };

  const user = await queryOne<{ id: number; email: string; name: string; password_hash: string; role: string }>(
    "SELECT id, email, name, password_hash, role FROM admin_users WHERE lower(email) = $1",
    [email]
  );
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!user || !ok) {
    await Promise.all([recordHit(`login:${email}`), recordHit(`login-ip:${ip}`)]);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    const left = 5 - (byEmail + 1);
    return { error: left > 0 && left <= 2 ? `Invalid email or password. ${left} attempt(s) left before a 15-minute lock.` : "Invalid email or password" };
  }
  if ((process.env.AUTH_SECRET || "").length < 16) {
    console.error("AUTH_SECRET is missing or shorter than 16 characters — cannot create admin session.");
    return { error: "Server setup error: AUTH_SECRET is not set (or is shorter than 16 characters). Add it to your environment variables and redeploy." };
  }
  await clearHits(`login:${email}`);
  await createSession({ uid: user.id, email: user.email, name: user.name, role: user.role === "editor" ? "editor" : "admin" });
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 8) return { error: "New password must be at least 8 characters" };
  const user = await queryOne<{ password_hash: string }>("SELECT password_hash FROM admin_users WHERE id = $1", [s.uid]);
  if (!user || !(await bcrypt.compare(current, user.password_hash))) return { error: "Current password is incorrect" };
  await query("UPDATE admin_users SET password_hash = $1 WHERE id = $2", [await bcrypt.hash(next, 12), s.uid]);
  return { ok: "Password updated" };
}

export async function createAdminAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireFullAdmin();
  const role = form.get("role") === "editor" ? "editor" : "admin";
  const email = str(form, "email", 200).toLowerCase();
  const name = str(form, "name", 100) || "Admin";
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email" };
  if (password.length < 8) return { error: "Password must be at least 8 characters" };
  try {
    await query("INSERT INTO admin_users (email, name, password_hash, role) VALUES ($1, $2, $3, $4)", [email, name, await bcrypt.hash(password, 12), role]);
  } catch {
    return { error: "An admin with this email already exists" };
  }
  revalidatePath("/admin/account");
  return { ok: `${role === "editor" ? "Editor" : "Admin"} ${email} created` };
}

export async function deleteUserAction(form: FormData) {
  const s = await requireFullAdmin();
  const id = Number(form.get("id"));
  if (id === s.uid) return; // can't delete yourself
  await query("DELETE FROM admin_users WHERE id = $1", [id]);
  revalidatePath("/admin/account");
}

/* ---------------- Case studies ---------------- */
export async function saveCaseStudyAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireFullAdmin();
  const id = Number(form.get("id")) || null;
  const title_en = str(form, "title_en", 200);
  let gallery: string[] = [];
  try {
    gallery = (JSON.parse(String(form.get("gallery") || "[]")) as string[]).map((u) => safeUrl(String(u))).filter(Boolean).slice(0, 12);
  } catch {}
  const data = {
    title_en,
    title_ar: str(form, "title_ar", 200),
    description_en: str(form, "description_en", 3000),
    description_ar: str(form, "description_ar", 3000),
    image_url: safeUrl(str(form, "image_url", 1000)),
    link: safeUrl(str(form, "link", 1000)) || null,
    sort_order: Number(form.get("sort_order")) || 0,
    is_published: form.get("is_published") === "on",
    slug: makeSlug(str(form, "slug", 120) || title_en),
    client_name: str(form, "client_name", 150) || null,
    tech: str(form, "tech", 300) || null,
    challenge_en: str(form, "challenge_en", 4000) || null,
    challenge_ar: str(form, "challenge_ar", 4000) || null,
    solution_en: str(form, "solution_en", 4000) || null,
    solution_ar: str(form, "solution_ar", 4000) || null,
    results_en: str(form, "results_en", 2000) || null,
    results_ar: str(form, "results_ar", 2000) || null,
    gallery: JSON.stringify(gallery),
    is_sample: false, // editing a sample turns it into your own content
  };
  if (!data.title_en || !data.title_ar) return { error: "Title is required in both English and Arabic" };
  if (!data.description_en || !data.description_ar) return { error: "Description is required in both English and Arabic" };
  if (!data.image_url) return { error: "Please upload an image or paste a valid image URL" };
  if (str(form, "link") && !data.link) return { error: "The project link must be a valid http(s) URL" };
  if (!data.slug) return { error: "URL slug is required" };

  const cols = Object.keys(data);
  const values = Object.values(data);
  try {
    if (id) {
      await query(`UPDATE case_studies SET ${cols.map((c, i) => `${c}=$${i + 1}`).join(", ")}, updated_at=now() WHERE id=$${cols.length + 1}`, [...values, id]);
    } else {
      await query(`INSERT INTO case_studies (${cols.join(", ")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")})`, values);
    }
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "23505") return { error: `Another case study already uses the URL slug "${data.slug}"` };
    throw e;
  }
  revalidateSite("cases");
  redirect("/admin/case-studies?saved=1");
}

export async function deleteCaseStudyAction(form: FormData) {
  await requireFullAdmin();
  await query("DELETE FROM case_studies WHERE id = $1", [Number(form.get("id"))]);
  revalidateSite("cases");
  redirect("/admin/case-studies?deleted=1");
}

/* ---------------- Blog ---------------- */
export async function savePostAction(_prev: FormState, form: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const id = Number(form.get("id")) || null;
  const locale = form.get("locale") === "ar" ? "ar" : "en";
  const title = str(form, "title", 250);
  const slug = makeSlug(str(form, "slug", 200) || title);
  const content_html = cleanArticleHtml(String(form.get("content_html") ?? ""));
  const excerpt = str(form, "excerpt", 500) || stripHtml(content_html).slice(0, 180);
  const status = form.get("status") === "published" ? "published" : "draft";
  const published_at = /^\d{4}-\d{2}-\d{2}$/.test(str(form, "published_at")) ? str(form, "published_at") : new Date().toISOString().slice(0, 10);
  const author = str(form, "author", 120) || s.name;
  const cover = safeUrl(str(form, "cover_image_url", 1000)) || null;

  if (!title) return { error: "Title is required" };
  if (!slug) return { error: "Slug is required" };
  if (!stripHtml(content_html)) return { error: "Article content is empty" };

  const values = [
    locale, slug, title, excerpt, content_html, cover, str(form, "cover_image_alt", 250) || null, author, published_at, status,
    str(form, "seo_title", 120) || null, str(form, "seo_description", 300) || null, str(form, "seo_keywords", 300) || null,
    str(form, "category", 60) || null, makeSlug(str(form, "translation_slug", 200)) || null,
  ];
  try {
    if (id) {
      await query(
        `UPDATE blog_posts SET locale=$1, slug=$2, title=$3, excerpt=$4, content_html=$5, cover_image_url=$6, cover_image_alt=$7, author=$8,
           published_at=$9, status=$10, seo_title=$11, seo_description=$12, seo_keywords=$13, category=$14, translation_slug=$15, is_sample=false, updated_at=now() WHERE id=$16`,
        [...values, id]
      );
    } else {
      await query(
        `INSERT INTO blog_posts (locale, slug, title, excerpt, content_html, cover_image_url, cover_image_alt, author, published_at, status, seo_title, seo_description, seo_keywords, category, translation_slug)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        values
      );
    }
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "23505") return { error: `Another ${locale.toUpperCase()} article already uses the slug "${slug}"` };
    throw e;
  }
  revalidateSite("posts");
  if (form.get("_stay") === "1") {
    const row = await queryOne<{ id: number }>("SELECT id FROM blog_posts WHERE locale = $1 AND slug = $2", [locale, slug]);
    redirect(`/admin/blog/${row!.id}?saved=1`);
  }
  redirect(`/admin/blog?lang=${locale}&saved=1`);
}

export async function deletePostAction(form: FormData) {
  await requireAdmin();
  const row = await queryOne<{ locale: string }>("DELETE FROM blog_posts WHERE id = $1 RETURNING locale", [Number(form.get("id"))]);
  revalidateSite("posts");
  redirect(`/admin/blog?lang=${row?.locale ?? "en"}&deleted=1`);
}

/* ---------------- Website content ---------------- */
export async function saveContentAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireFullAdmin();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    for (const f of ALL_FIELDS) {
      if (!form.has(`${f.key}__en`) && !form.has(`${f.key}__shared`)) continue;
      const en = f.shared ? str(form, `${f.key}__shared`, 5000) : str(form, `${f.key}__en`, 5000);
      const ar = f.shared ? en : str(form, `${f.key}__ar`, 5000);
      await client.query(
        `INSERT INTO site_settings (key, value_en, value_ar, updated_at) VALUES ($1, $2, $3, now())
         ON CONFLICT (key) DO UPDATE SET value_en = EXCLUDED.value_en, value_ar = EXCLUDED.value_ar, updated_at = now()`,
        [f.key, en, ar]
      );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  revalidateSite("content");
  return { ok: "Website content saved" };
}

/* ---------------- Messages ---------------- */
export async function toggleMessageReadAction(form: FormData) {
  await requireFullAdmin();
  await query("UPDATE contact_messages SET is_read = NOT is_read WHERE id = $1", [Number(form.get("id"))]);
  revalidatePath("/admin/messages");
}

export async function deleteMessageAction(form: FormData) {
  await requireFullAdmin();
  await query("DELETE FROM contact_messages WHERE id = $1", [Number(form.get("id"))]);
  revalidatePath("/admin/messages");
}

/* ---------------- Testimonials ---------------- */
export async function saveTestimonialAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireFullAdmin();
  const id = Number(form.get("id")) || null;
  const d = {
    name: str(form, "name", 120),
    role_en: str(form, "role_en", 150),
    role_ar: str(form, "role_ar", 150),
    quote_en: str(form, "quote_en", 1200),
    quote_ar: str(form, "quote_ar", 1200),
    avatar_url: safeUrl(str(form, "avatar_url", 1000)) || null,
    rating: Math.min(5, Math.max(1, Number(form.get("rating")) || 5)),
    sort_order: Number(form.get("sort_order")) || 0,
    is_published: form.get("is_published") === "on",
    is_sample: false,
  };
  if (!d.name) return { error: "Name is required" };
  if (!d.quote_en || !d.quote_ar) return { error: "The testimonial text is required in both English and Arabic" };
  const cols = Object.keys(d), vals = Object.values(d);
  if (id) await query(`UPDATE testimonials SET ${cols.map((c, i) => `${c}=$${i + 1}`).join(", ")} WHERE id=$${cols.length + 1}`, [...vals, id]);
  else await query(`INSERT INTO testimonials (${cols.join(", ")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")})`, vals);
  revalidateSite("proof");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonialAction(form: FormData) {
  await requireFullAdmin();
  await query("DELETE FROM testimonials WHERE id = $1", [Number(form.get("id"))]);
  revalidateSite("proof");
  redirect("/admin/testimonials?deleted=1");
}

/* ---------------- Client logos ---------------- */
export async function saveClientAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireFullAdmin();
  const id = Number(form.get("id")) || null;
  const d = {
    name: str(form, "name", 120),
    logo_url: safeUrl(str(form, "logo_url", 1000)),
    website: safeUrl(str(form, "website", 1000)) || null,
    sort_order: Number(form.get("sort_order")) || 0,
    is_published: form.get("is_published") === "on",
    is_sample: false,
  };
  if (!d.name) return { error: "Client name is required" };
  if (!d.logo_url) return { error: "Please upload a logo" };
  const cols = Object.keys(d), vals = Object.values(d);
  if (id) await query(`UPDATE clients SET ${cols.map((c, i) => `${c}=$${i + 1}`).join(", ")} WHERE id=$${cols.length + 1}`, [...vals, id]);
  else await query(`INSERT INTO clients (${cols.join(", ")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")})`, vals);
  revalidateSite("proof");
  redirect("/admin/clients?saved=1");
}

export async function deleteClientAction(form: FormData) {
  await requireFullAdmin();
  await query("DELETE FROM clients WHERE id = $1", [Number(form.get("id"))]);
  revalidateSite("proof");
  redirect("/admin/clients?deleted=1");
}

/* ---------------- Media library ---------------- */
export async function deleteMediaAction(form: FormData) {
  await requireAdmin();
  const url = String(form.get("url") || "");
  if (await isMediaUsed(url)) return; // never delete an image that's still on the site
  if (url.startsWith("/api/media/")) {
    await query("DELETE FROM media WHERE id = $1", [url.split("/").pop()]);
  } else if (process.env.BLOB_READ_WRITE_TOKEN && url.includes(".blob.vercel-storage.com/")) {
    const { del } = await import("@vercel/blob");
    await del(url);
  }
  revalidatePath("/admin/media");
}

/* ---------------- Project form options ---------------- */
export async function saveBriefOptionAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireFullAdmin();
  const id = Number(form.get("id")) || null;
  const kind = String(form.get("kind"));
  if (!["service", "budget", "timeline"].includes(kind)) return { error: "Invalid option type" };
  const label_en = str(form, "label_en", 100);
  const label_ar = str(form, "label_ar", 100);
  const sort_order = Number(form.get("sort_order")) || 0;
  const is_active = form.get("is_active") === "on";
  if (!label_en || !label_ar) return { error: "English and Arabic labels are required" };
  if (id) {
    await query("UPDATE brief_options SET label_en=$1, label_ar=$2, sort_order=$3, is_active=$4 WHERE id=$5", [label_en, label_ar, sort_order, is_active, id]);
  } else {
    const value = makeSlug(str(form, "value", 40) || label_en).slice(0, 40) || `option-${Date.now()}`;
    try {
      await query("INSERT INTO brief_options (kind, value, label_en, label_ar, sort_order, is_active) VALUES ($1,$2,$3,$4,$5,$6)", [kind, value, label_en, label_ar, sort_order, is_active]);
    } catch {
      return { error: `An option with the code "${value}" already exists` };
    }
  }
  revalidateSite("brief");
  revalidatePath("/admin/project-form");
  return { ok: "Saved" };
}

export async function deleteBriefOptionAction(form: FormData) {
  await requireFullAdmin();
  await query("DELETE FROM brief_options WHERE id = $1", [Number(form.get("id"))]);
  revalidateSite("brief");
  revalidatePath("/admin/project-form");
}

/* ---------------- Sample data ---------------- */
export async function removeSampleDataAction() {
  await requireFullAdmin();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    for (const t of ["case_studies", "blog_posts", "testimonials", "clients", "contact_messages"]) {
      await client.query(`DELETE FROM ${t} WHERE is_sample = true`);
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  revalidateSite("cases", "posts", "proof");
  redirect("/admin?samples=removed");
}
