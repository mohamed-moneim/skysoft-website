"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import Script from "next/script";
import Link from "next/link";
import { Send, CheckCircle2 } from "lucide-react";
import { sendContactMessage, type ContactState } from "./actions";
import type { Dictionary, Locale } from "@/lib/i18n";

type Turnstile = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id: string) => void };
declare global { interface Window { turnstile?: Turnstile } }

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const input = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10";

type Opt = { value: string; label: string };
export type BriefOptions = { services: Opt[]; budgets: Opt[]; timelines: Opt[] };

export default function ContactForm({ locale, t, options }: { locale: Locale; t: Dictionary; options: BriefOptions }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, null);
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  // Render the Cloudflare Turnstile widget (only when keys are configured).
  const renderWidget = () => {
    if (!SITE_KEY || !box.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(box.current, { sitekey: SITE_KEY, language: locale, theme: "light", size: "flexible" });
  };
  useEffect(() => {
    renderWidget();
    return () => { if (widget.current && window.turnstile) window.turnstile.remove(widget.current); widget.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (state?.error && widget.current) window.turnstile?.reset(widget.current); }, [state]);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-emerald-50 p-10 text-center text-emerald-800">
        <CheckCircle2 className="h-12 w-12" />
        <p className="mt-4 text-lg font-medium">{t.contact.success}</p>
      </div>
    );
  }

  const errorText = state?.error === "rate" ? t.contact.rateLimited : state?.error === "captcha" ? t.contact.captcha : state?.error ? t.contact.error : null;

  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="grid gap-4 sm:grid-cols-2">
      {SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderWidget} />}
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="sm:col-span-1">
        <span className="mb-2 block text-sm font-medium">{t.contact.name}</span>
        <input name="name" required className={input} />
      </label>
      <label className="sm:col-span-1">
        <span className="mb-2 block text-sm font-medium">{t.contact.emailField}</span>
        <input name="email" type="email" required dir="ltr" className={input} />
      </label>
      <label className="sm:col-span-1">
        <span className="mb-2 block text-sm font-medium">{t.contact.phoneField}</span>
        <input name="phone" type="tel" dir="ltr" className={input} />
      </label>
      <label className="sm:col-span-1">
        <span className="mb-2 block text-sm font-medium">{t.brief.company}</span>
        <input name="company" className={input} />
      </label>
      {options.services.length > 0 && <fieldset className="sm:col-span-2">
        <legend className="mb-2 block text-sm font-medium">{t.brief.services}</legend>
        <div className="flex flex-wrap gap-2">
          {options.services.map(({ value, label }) => (
            <label key={value} className="cursor-pointer">
              <input type="checkbox" name="services" value={value} className="peer sr-only" />
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20">
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>}
      {options.budgets.length > 0 && (
        <label className="sm:col-span-1">
          <span className="mb-2 block text-sm font-medium">{t.brief.budget}</span>
          <select name="budget" className={input} defaultValue="">
            <option value="">{t.brief.notSure}</option>
            {options.budgets.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      )}
      {options.timelines.length > 0 && (
        <label className="sm:col-span-1">
          <span className="mb-2 block text-sm font-medium">{t.brief.timeline}</span>
          <select name="timeline" className={input} defaultValue="">
            <option value="">{t.brief.flexible}</option>
            {options.timelines.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      )}
      <label className="sm:col-span-2">
        <span className="mb-2 block text-sm font-medium">{t.contact.message}</span>
        <textarea name="message" required rows={5} className={input} />
      </label>
      {SITE_KEY && <div ref={box} className="sm:col-span-2" />}
      <p className="text-sm text-muted sm:col-span-2">
        {t.brief.consent} <Link href={`/${locale}/privacy`} className="font-medium text-brand-600 underline-offset-2 hover:underline">{t.legal.privacy}</Link>.
      </p>
      {errorText && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{errorText}</p>}
      <button disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-gradient px-7 py-3.5 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:shadow-brand-500/50 disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
        {pending ? t.contact.sending : t.contact.send} <Send className={`h-4 w-4 ${locale === "ar" ? "-scale-x-100" : ""}`} />
      </button>
    </form>
  );
}
