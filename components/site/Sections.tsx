/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe, Apple, Sparkles, Check, Clock, ShieldCheck, Layers, Zap, CalendarDays, UserRound, Star, Plus, Clock3 } from "lucide-react";
import { StreamLines } from "./Brand";
import { formatDate, type Dictionary, type Locale } from "@/lib/i18n";
import { readingMinutes, type BlogPost, type CaseStudy, type Client, type Testimonial } from "@/lib/data";

type C = Record<string, string>;

export function AndroidIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.6 9.48 19.44 6.3a.38.38 0 0 0-.66-.38L16.9 9.15a11.4 11.4 0 0 0-9.8 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52ZM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z" />
    </svg>
  );
}

const Arrow = ({ locale, className = "h-4 w-4" }: { locale: Locale; className?: string }) => (
  <ArrowRight className={`${className} ${locale === "ar" ? "rotate-180" : ""}`} />
);

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] ${light ? "text-sky-cyan" : "text-brand-600"}`}>
      <span className="h-[3px] w-6 rounded-full bg-brand-gradient" />
      {children}
    </span>
  );
}

/* ---------------- Hero ---------------- */
export function Hero({ locale, t, c }: { locale: Locale; t: Dictionary; c: C }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -top-40 end-[-10%] h-[520px] w-[520px] rounded-full bg-brand-500/30 blur-[120px]" />
      <div className="absolute bottom-[-200px] start-[-10%] h-[420px] w-[420px] rounded-full bg-sky-cyan/20 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pb-32 lg:pt-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-sky-cyan backdrop-blur">
            <Sparkles className="h-4 w-4" /> {c.hero_badge}
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
            {c.hero_title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{c.hero_subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href={`/${locale}/contact`} className="group inline-flex items-center gap-2 rounded-full bg-brand-gradient px-7 py-3.5 font-semibold shadow-xl shadow-brand-500/30 transition hover:shadow-brand-500/50">
              {c.hero_cta_primary} <Arrow locale={locale} className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link href={`/${locale}/case-studies`} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:border-sky-cyan hover:text-sky-cyan">
              {c.hero_cta_secondary}
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-300">
            {t.home.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-sky-cyan/15 text-sky-cyan"><Check className="h-3.5 w-3.5" /></span>{h}</li>
            ))}
          </ul>
        </div>

        <HeroVisual onTime={t.home.highlights[1]} ai={t.home.highlights[2]} />
      </div>
    </section>
  );
}

function HeroVisual({ onTime, ai }: { onTime: string; ai: string }) {
  return (
    <div className="relative mx-auto w-full max-w-lg" dir="ltr" aria-hidden="true">
      <StreamLines className="absolute -left-16 top-1/2 w-56 -translate-y-1/2 opacity-90 sm:-left-28 sm:w-72" />
      {/* Browser window */}
      <div className="relative ms-auto w-[86%] rounded-2xl border border-white/10 bg-navy-900/90 shadow-2xl shadow-black/40 backdrop-blur">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
          <span className="ms-3 h-5 flex-1 rounded-md bg-white/5 px-2 text-[10px] leading-5 text-slate-400">yourproduct.com</span>
        </div>
        <div className="space-y-3 p-5 font-mono text-[11px] leading-relaxed">
          <p><span className="text-sky-cyan">✦ ai</span> <span className="text-slate-400">generate</span> <span className="text-white">checkout-flow</span></p>
          <div className="space-y-2">
            <div className="h-2 w-[85%] rounded bg-gradient-to-r from-sky-cyan/70 to-brand-500/70" />
            <div className="h-2 w-[60%] rounded bg-white/15" />
            <div className="h-2 w-[72%] rounded bg-white/15" />
            <div className="h-2 w-[45%] rounded bg-brand-500/60" />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="h-16 rounded-lg bg-white/5" /><div className="h-16 rounded-lg bg-brand-500/25" /><div className="h-16 rounded-lg bg-white/5" />
          </div>
          <p className="text-emerald-300">✓ 48 tests passed · reviewed by engineer</p>
        </div>
      </div>
      {/* Phone */}
      <div className="absolute -bottom-10 left-6 w-36 animate-float rounded-[1.6rem] border-4 border-navy-700 bg-white p-2 shadow-2xl shadow-black/50 sm:w-40">
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-slate-300" />
        <div className="space-y-2 rounded-xl bg-brand-50 p-2.5">
          <div className="h-14 rounded-lg bg-brand-gradient" />
          <div className="h-2 w-3/4 rounded bg-navy-900/70" />
          <div className="h-2 w-1/2 rounded bg-slate-300" />
          <div className="grid grid-cols-2 gap-1.5 pt-1"><div className="h-8 rounded-md bg-white" /><div className="h-8 rounded-md bg-white" /></div>
          <div className="h-6 rounded-full bg-navy-900" />
        </div>
      </div>
      {/* Badges */}
      <div className="absolute -top-5 right-2 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 shadow-xl">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-emerald-600"><Clock className="h-4 w-4" /></span> {onTime}
      </div>
      <div className="absolute -bottom-4 right-4 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 shadow-xl">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-100 text-brand-600"><Sparkles className="h-4 w-4" /></span> {ai}
      </div>
    </div>
  );
}

/* ---------------- Page hero (inner pages) ---------------- */
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -top-32 end-0 h-80 w-80 rounded-full bg-brand-500/30 blur-[100px]" />
      <div className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">{intro}</p>}
      </div>
    </section>
  );
}

/* ---------------- Services ---------------- */
export function ServicesGrid({ c, detailed = false }: { c: C; detailed?: boolean }) {
  const items = [
    { k: "web", icon: <Globe className="h-7 w-7" />, tags: ["Next.js", "React", "SEO", "SaaS"] },
    { k: "android", icon: <AndroidIcon className="h-7 w-7" />, tags: ["Kotlin", "Flutter", "Google Play"] },
    { k: "ios", icon: <Apple className="h-7 w-7" />, tags: ["Swift", "Flutter", "App Store"] },
    { k: "ai", icon: <Sparkles className="h-7 w-7" />, tags: ["LLMs", "Chatbots", "Automation"] },
  ];
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s, i) => (
        <article
          key={s.k}
          className={`group relative overflow-hidden rounded-3xl border p-7 transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${
            s.k === "ai" ? "border-transparent bg-navy-900 text-white hover:shadow-brand-500/30" : "border-slate-200 bg-white hover:border-brand-200 hover:shadow-brand-500/10"
          }`}
        >
          {s.k === "ai" && <div className="absolute -end-16 -top-16 h-44 w-44 rounded-full bg-brand-500/40 blur-3xl" />}
          <div className={`relative grid h-14 w-14 place-items-center rounded-2xl ${s.k === "ai" ? "bg-brand-gradient text-white" : "bg-brand-50 text-brand-600 group-hover:bg-brand-gradient group-hover:text-white"} transition`}>
            {s.icon}
          </div>
          <span className={`absolute end-6 top-6 font-mono text-sm ${s.k === "ai" ? "text-white/30" : "text-slate-300"}`}>0{i + 1}</span>
          <h3 className="relative mt-6 text-xl font-semibold">{c[`service_${s.k}_title`]}</h3>
          <p className={`relative mt-3 leading-relaxed ${s.k === "ai" ? "text-slate-300" : "text-muted"}`}>{c[`service_${s.k}_text`]}</p>
          {detailed && (
            <ul className="relative mt-5 flex flex-wrap gap-2" dir="ltr">
              {s.tags.map((tag) => (
                <li key={tag} className={`rounded-full px-3 py-1 text-xs font-medium ${s.k === "ai" ? "bg-white/10 text-sky-cyan" : "bg-slate-100 text-slate-600"}`}>{tag}</li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}

/* ---------------- Why us ---------------- */
export function Pillars({ c }: { c: C }) {
  const icons = [<Zap key="1" className="h-6 w-6" />, <Clock key="2" className="h-6 w-6" />, <ShieldCheck key="3" className="h-6 w-6" />, <Layers key="4" className="h-6 w-6" />];
  return (
    <div className="grid gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((n, i) => (
        <div key={n} className="bg-white p-8">
          <div className="text-brand-500">{icons[i]}</div>
          <h3 className="mt-5 text-lg font-semibold">{c[`pillar${n}_title`]}</h3>
          <p className="mt-2 leading-relaxed text-muted">{c[`pillar${n}_text`]}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Process ---------------- */
export function Process({ c }: { c: C }) {
  return (
    <ol className="relative grid gap-8 md:grid-cols-4">
      <div className="absolute start-0 end-0 top-7 hidden h-[3px] rounded-full bg-gradient-to-r from-sky-cyan via-brand-500 to-indigo-deep opacity-30 md:block" />
      {[1, 2, 3, 4].map((n) => (
        <li key={n} className="relative">
          <span className="relative z-10 grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-brand-gradient text-lg font-bold text-white shadow-lg shadow-brand-500/30">
            {n}
          </span>
          <h3 className="mt-5 text-lg font-semibold">{c[`step${n}_title`]}</h3>
          <p className="mt-2 leading-relaxed text-muted">{c[`step${n}_text`]}</p>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- Case studies ---------------- */
export function CaseStudyCard({ cs, locale, t }: { cs: CaseStudy; locale: Locale; t: Dictionary }) {
  const title = locale === "ar" ? cs.title_ar : cs.title_en;
  const desc = locale === "ar" ? cs.description_ar : cs.description_en;
  const href = `/${locale}/case-studies/${cs.slug}`;
  const tech = (cs.tech || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 3);
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-500/10">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        <img src={cs.image_url} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-7">
        {tech.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-1.5" dir="ltr">
            {tech.map((x) => <li key={x} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">{x}</li>)}
          </ul>
        )}
        <h3 className="text-xl font-semibold"><Link href={href} className="hover:text-brand-600">{title}</Link></h3>
        <p className="mt-3 line-clamp-3 flex-1 leading-relaxed text-muted">{desc}</p>
        <div className="mt-6 flex items-center justify-between gap-3">
          <Link href={href} className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700">
            {t.caseStudy.viewCase} <Arrow locale={locale} />
          </Link>
          {cs.link && (
            <a href={cs.link} target="_blank" rel="noopener noreferrer" title={t.common.visitProject} aria-label={t.common.visitProject}
              className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-brand-500 hover:text-brand-600">
              <ArrowUpRight className={`h-4 w-4 ${locale === "ar" ? "-scale-x-100" : ""}`} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------------- Social proof ---------------- */
export function ClientsStrip({ clients, t }: { clients: Client[]; t: Dictionary }) {
  if (!clients.length) return null;
  return (
    <section className="border-b border-slate-100 py-14">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-muted">{t.proof.clientsTitle}</p>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
          {clients.map((c) => {
            const logo = <img src={c.logo_url} alt={c.name} title={c.name} loading="lazy" className="h-10 w-auto max-w-[220px] object-contain opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0" />;
            return <li key={c.id}>{c.website ? <a href={c.website} target="_blank" rel="noopener noreferrer">{logo}</a> : logo}</li>;
          })}
        </ul>
      </div>
    </section>
  );
}

export function Testimonials({ items, locale, t }: { items: Testimonial[]; locale: Locale; t: Dictionary }) {
  if (!items.length) return null;
  return (
    <section className="relative overflow-hidden bg-navy-950 py-24 text-white">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -top-40 start-1/3 h-96 w-96 rounded-full bg-brand-500/25 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow light>{t.proof.testimonialsEyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{t.proof.testimonialsTitle}</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((x) => (
            <figure key={x.id} className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
              <div className="flex gap-0.5 text-amber-400" aria-label={`${x.rating}/5`}>
                {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < x.rating ? "fill-current" : "opacity-25"}`} />)}
              </div>
              <blockquote className="mt-5 flex-1 text-lg leading-relaxed text-slate-200">&ldquo;{locale === "ar" ? x.quote_ar : x.quote_en}&rdquo;</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {x.avatar_url ? (
                  <img src={x.avatar_url} alt="" className="h-11 w-11 rounded-full object-cover" />
                ) : (
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-gradient font-bold">{x.name.charAt(0)}</span>
                )}
                <span>
                  <span className="block font-semibold">{x.name}</span>
                  <span className="block text-sm text-slate-400">{locale === "ar" ? x.role_ar : x.role_en}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq({ c, t }: { c: C; t: Dictionary }) {
  const items = [1, 2, 3, 4, 5].map((n) => ({ q: c[`faq${n}_q`], a: c[`faq${n}_a`] })).filter((x) => x.q && x.a);
  if (!items.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
  return (
    <section className="mx-auto max-w-4xl px-5 py-24 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="text-center">
        <Eyebrow>{t.faqEyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{c.faq_title}</h2>
      </div>
      <div className="mt-12 space-y-3">
        {items.map((x, i) => (
          <details key={i} className="group rounded-2xl border border-slate-200 bg-white px-6 py-5 open:shadow-lg open:shadow-brand-500/5" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {x.q}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-open:rotate-45"><Plus className="h-4 w-4" /></span>
            </summary>
            <p className="mt-3 leading-relaxed text-muted">{x.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Blog ---------------- */
export function PostCard({ post, locale, t }: { post: BlogPost; locale: Locale; t: Dictionary }) {
  const href = `/${locale}/blog/${post.slug}`;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-500/10">
      <Link href={href} className="relative block aspect-[16/9] overflow-hidden bg-brand-gradient">
        {post.cover_image_url ? (
          <img src={post.cover_image_url} alt={post.cover_image_alt || post.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center"><img src="/brand/cloud.png" alt="" className="w-1/3 brightness-0 invert opacity-80" /></div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /><time dateTime={post.published_at}>{formatDate(post.published_at, locale)}</time></span>
          <span className="flex items-center gap-1.5"><UserRound className="h-4 w-4" />{post.author}</span>
          {post.content_length ? <span className="flex items-center gap-1.5"><Clock3 className="h-4 w-4" />{readingMinutes(post.content_length)} {t.blogX.minRead}</span> : null}
        </div>
        {post.category && <span className="mt-3 self-start rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{post.category}</span>}
        <h3 className="mt-3 text-xl font-semibold leading-snug"><Link href={href} className="hover:text-brand-600">{post.title}</Link></h3>
        {post.excerpt && <p className="mt-3 line-clamp-3 flex-1 leading-relaxed text-muted">{post.excerpt}</p>}
        <Link href={href} className="mt-6 inline-flex items-center gap-1.5 self-start font-semibold text-brand-600 hover:text-brand-700">
          {t.common.readMore} <Arrow locale={locale} />
        </Link>
      </div>
    </article>
  );
}

/* ---------------- CTA ---------------- */
export function CtaBanner({ locale, t, c }: { locale: Locale; t: Dictionary; c: C }) {
  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-brand-gradient px-8 py-14 text-white sm:px-14">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <StreamLines className="absolute -end-10 -bottom-6 w-80 opacity-30" />
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">{c.cta_title}</h2>
            <p className="mt-3 max-w-xl text-lg text-white/85">{c.cta_text}</p>
          </div>
          <Link href={`/${locale}/contact`} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-navy-900 shadow-xl transition hover:bg-navy-900 hover:text-white">
            {t.common.getInTouch} <Arrow locale={locale} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SectionHeader({ eyebrow, title, intro, action }: { eyebrow: string; title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        {intro && <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function ViewAll({ href, label, locale }: { href: string; label: string; locale: Locale }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 font-semibold text-navy-900 transition hover:border-brand-500 hover:text-brand-600">
      {label} <Arrow locale={locale} />
    </Link>
  );
}

/** Logo mark on a dark card, used on the About page. */
export function StreamLinesBlock() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-navy-950 p-10" aria-hidden="true">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -end-10 -top-10 h-60 w-60 rounded-full bg-brand-500/40 blur-3xl" />
      <div className="relative flex items-center justify-center gap-0 py-10" dir="ltr">
        <StreamLines className="w-40 -me-4" />
        <img src="/brand/cloud.png" alt="" className="w-48 animate-float brightness-125" />
      </div>
      <p className="relative text-center font-[Poppins] text-2xl tracking-tight text-white" dir="ltr">
        <span className="font-bold">SKY</span> <span className="text-sky-cyan">SOFT</span>
      </p>
      <p className="relative mt-2 text-center text-xs uppercase tracking-[0.35em] text-slate-400" dir="ltr">Alexandria · Egypt</p>
    </div>
  );
}
