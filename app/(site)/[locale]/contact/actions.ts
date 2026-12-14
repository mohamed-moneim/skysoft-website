"use server";

import { after } from "next/server";
import { query } from "@/lib/db";
import { getBriefLabels, getContent } from "@/lib/data";
import { adminNotificationEmail, customerConfirmationEmail, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/i18n";
import { countHits, getClientIp, recordHit, verifyTurnstile } from "@/lib/security";

export type ContactState = { ok: boolean; error?: "invalid" | "rate" | "captcha" } | null;

const MAX_PER_HOUR = 5;


export async function sendContactMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot field: real visitors never fill it
  if (String(form.get("company_website") || "")) return { ok: true };

  const name = String(form.get("name") || "").trim().slice(0, 200);
  const email = String(form.get("email") || "").trim().slice(0, 200);
  const phone = String(form.get("phone") || "").trim().slice(0, 50);
  const message = String(form.get("message") || "").trim().slice(0, 5000);
  const locale = form.get("locale") === "ar" ? "ar" : "en";
  const company = String(form.get("company") || "").trim().slice(0, 150);
  // Only accept option codes that exist in Admin → Project Form
  const labels = await getBriefLabels();
  const services = form.getAll("services").map(String).filter((x) => x in labels.services).join(",");
  const budget = String(form.get("budget") || "") in labels.budget ? String(form.get("budget")) : "";
  const timeline = String(form.get("timeline") || "") in labels.timeline ? String(form.get("timeline")) : "";

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "invalid" };

  const ip = await getClientIp();
  if (!(await verifyTurnstile(form.get("cf-turnstile-response") as string | null, ip))) return { ok: false, error: "captcha" };
  if ((await countHits(`contact:${ip}`, 60)) >= MAX_PER_HOUR) return { ok: false, error: "rate" };
  await recordHit(`contact:${ip}`);

  await query(
    "INSERT INTO contact_messages (name, email, phone, message, locale, company, services, budget, timeline) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
    [name, email, phone || null, message, locale, company || null, services || null, budget || null, timeline || null]
  );

  // Send emails after the response so the visitor doesn't wait.
  after(async () => {
    if (!process.env.RESEND_API_KEY) return;
    const c = await getContent(locale);
    const msg = { name, email, phone, message, locale, company, services, budget, timeline } as const;
    const notifyTo = process.env.CONTACT_NOTIFY_EMAIL || c.contact_email;
    await sendEmail({ to: notifyTo, subject: `New project request from ${name}`, html: adminNotificationEmail(msg, siteUrl(), labels), replyTo: email });
    const confirm = customerConfirmationEmail(msg, c);
    await sendEmail({ to: email, subject: confirm.subject, html: confirm.html, replyTo: notifyTo });
  });

  return { ok: true };
}
