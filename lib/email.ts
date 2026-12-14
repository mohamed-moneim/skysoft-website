import "server-only";

/**
 * Sends email through Resend (https://resend.com). Optional: if RESEND_API_KEY
 * is not set, emails are skipped and messages are only saved in the admin panel.
 */
export async function sendEmail(opts: { to: string; subject: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { skipped: true as const };
  const from = process.env.EMAIL_FROM || "Sky Soft <onboarding@resend.dev>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html: opts.html, reply_to: opts.replyTo }),
    });
    if (!res.ok) console.error("Email send failed", res.status, await res.text().catch(() => ""));
    return { ok: res.ok };
  } catch (e) {
    console.error("Email send failed (network)", (e as Error).message);
    return { ok: false };
  }
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const shell = (dir: "ltr" | "rtl", inner: string) => `<!doctype html><html dir="${dir}"><body style="margin:0;background:#f1f5f9;font-family:Segoe UI,Tahoma,Arial,sans-serif;color:#0a1b33">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:linear-gradient(120deg,#15c0e8,#0d71fc,#10379a);background-color:#0d71fc;padding:22px 28px;color:#fff;font-size:20px;font-weight:700" dir="ltr">SKY <span style="font-weight:400">SOFT</span></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.7;text-align:${dir === "rtl" ? "right" : "left"}">${inner}</td></tr>
</table></td></tr></table></body></html>`;

type Msg = { name: string; email: string; phone: string; message: string; locale: "en" | "ar"; company?: string; services?: string; budget?: string; timeline?: string };

export type BriefLabels = { services: Record<string, string>; budget: Record<string, string>; timeline: Record<string, string> };

export function adminNotificationEmail(m: Msg, siteUrl: string, L: BriefLabels) {
  const row = (k: string, v: string) => `<tr><td style="padding:6px 12px 6px 0;color:#5a6b85;white-space:nowrap">${k}</td><td style="padding:6px 0;font-weight:600">${v}</td></tr>`;
  return shell("ltr", `<h2 style="margin:0 0 16px">New message from the website</h2>
<table cellpadding="0" cellspacing="0">${row("Name", esc(m.name))}${row("Email", `<a href="mailto:${esc(m.email)}">${esc(m.email)}</a>`)}${m.phone ? row("Phone", `<a href="tel:${esc(m.phone)}">${esc(m.phone)}</a>`) : ""}${m.company ? row("Company", esc(m.company)) : ""}${m.services ? row("Needs", m.services.split(",").map((x) => L.services[x] || x).join(", ")) : ""}${m.budget ? row("Budget", L.budget[m.budget] || m.budget) : ""}${m.timeline ? row("Timeline", L.timeline[m.timeline] || m.timeline) : ""}${row("Language", m.locale === "ar" ? "Arabic" : "English")}</table>
<div style="margin-top:18px;padding:16px;background:#f1f5f9;border-radius:12px;white-space:pre-line" dir="auto">${esc(m.message)}</div>
<p style="margin-top:22px"><a href="${siteUrl}/admin/messages" style="background:#0d71fc;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:600">Open in admin panel</a></p>
<p style="color:#5a6b85;font-size:13px">Reply to this email to answer ${esc(m.name)} directly.</p>`);
}

export function customerConfirmationEmail(m: Msg, c: Record<string, string>) {
  const wa = `https://wa.me/${c.contact_whatsapp}`;
  if (m.locale === "ar") {
    return {
      subject: "استلمنا رسالتك — سكاي سوفت",
      html: shell("rtl", `<p>مرحباً ${esc(m.name)}،</p><p>شكراً لتواصلك مع سكاي سوفت. استلمنا رسالتك وسيتواصل معك أحد أعضاء فريقنا خلال يوم عمل واحد.</p>
<p>للتواصل الأسرع يمكنك مراسلتنا على <a href="${wa}">واتساب</a> أو الاتصال على <bdi dir="ltr" style="unicode-bidi:isolate">${esc(c.contact_phone)}</bdi>.</p><p>مع التحية،<br>فريق سكاي سوفت</p>`),
    };
  }
  return {
    subject: "We received your message — Sky Soft",
    html: shell("ltr", `<p>Hi ${esc(m.name)},</p><p>Thanks for reaching out to Sky Soft. We've received your message and a member of our team will get back to you within one business day.</p>
<p>Need a faster answer? Message us on <a href="${wa}">WhatsApp</a> or call ${esc(c.contact_phone)}.</p><p>Best regards,<br>The Sky Soft team</p>`),
  };
}
