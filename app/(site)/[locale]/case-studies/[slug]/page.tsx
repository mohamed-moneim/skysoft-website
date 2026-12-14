/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Building2, Code2 } from "lucide-react";
import { CaseStudyCard, CtaBanner, Eyebrow } from "@/components/site/Sections";
import { getCaseStudyBySlug, getContent, getPublishedCaseStudies } from "@/lib/data";
import { getDictionary, isLocale, siteUrl, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const cs = await getCaseStudyBySlug(decodeURIComponent(slug));
  if (!cs) notFound();
  return { locale: locale as Locale, cs };
}

export async function generateMetadata({ params }: Props) {
  const { locale, cs } = await load(params);
  const c = await getContent(locale);
  return buildMetadata({
    locale,
    path: `/case-studies/${cs.slug}`,
    title: locale === "ar" ? cs.title_ar : cs.title_en,
    description: (locale === "ar" ? cs.description_ar : cs.description_en).slice(0, 160),
    image: cs.image_url,
    siteName: c.site_name,
  });
}

export default async function CaseStudyPage({ params }: Props) {
  const { locale, cs } = await load(params);
  const t = getDictionary(locale);
  const c = await getContent(locale);
  const L = (en: string | null, ar: string | null) => (locale === "ar" ? ar || en : en || ar) || "";
  const title = L(cs.title_en, cs.title_ar);
  const tech = (cs.tech || "").split(",").map((x) => x.trim()).filter(Boolean);
  const results = L(cs.results_en, cs.results_ar).split("\n").map((x) => x.trim()).filter(Boolean);
  const sections = [
    { title: t.caseStudy.challenge, text: L(cs.challenge_en, cs.challenge_ar) },
    { title: t.caseStudy.solution, text: L(cs.solution_en, cs.solution_ar) },
  ].filter((x) => x.text);
  const others = (await getPublishedCaseStudies()).filter((x) => x.id !== cs.id).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description: L(cs.description_en, cs.description_ar),
    image: cs.image_url.startsWith("http") ? cs.image_url : `${siteUrl()}${cs.image_url}`,
    creator: { "@type": "Organization", name: c.site_name, url: siteUrl() },
    url: `${siteUrl()}/${locale}/case-studies/${cs.slug}`,
    inLanguage: locale,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute -top-32 end-0 h-80 w-80 rounded-full bg-brand-500/30 blur-[100px]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-40 pt-14 lg:px-8">
          <Link href={`/${locale}/case-studies`} className="inline-flex items-center gap-2 text-sm font-medium text-sky-cyan hover:text-white">
            <ArrowLeft className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} /> {t.caseStudy.back}
          </Link>
          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-300">{L(cs.description_en, cs.description_ar)}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {cs.client_name && <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm"><Building2 className="h-4 w-4 text-sky-cyan" />{t.caseStudy.client}: {cs.client_name}</span>}
            {cs.link && (
              <a href={cs.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2 text-sm font-semibold shadow-lg shadow-brand-500/30">
                {t.common.visitProject} <ArrowUpRight className={`h-4 w-4 ${locale === "ar" ? "-scale-x-100" : ""}`} />
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="relative mx-auto -mt-28 max-w-6xl px-5 lg:px-8">
        <img src={cs.image_url} alt={title} className="aspect-[16/9] w-full rounded-3xl object-cover shadow-2xl shadow-navy-900/25" />
      </div>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_320px] lg:px-8">
        <div className="space-y-12">
          {sections.map((x) => (
            <div key={x.title}>
              <Eyebrow>{x.title}</Eyebrow>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-slate-700">{x.text.split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
            </div>
          ))}
          {cs.gallery?.length > 0 && (
            <div>
              <Eyebrow>{t.caseStudy.gallery}</Eyebrow>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {cs.gallery.map((src, i) => (
                  <a key={i} href={src} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-slate-200">
                    <img src={src} alt={`${title} — ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition hover:scale-105" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          {results.length > 0 && (
            <div className="rounded-3xl bg-navy-900 p-7 text-white">
              <h2 className="text-lg font-semibold">{t.caseStudy.results}</h2>
              <ul className="mt-5 space-y-4">
                {results.map((r) => <li key={r} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-cyan" /><span className="leading-relaxed text-slate-200">{r}</span></li>)}
              </ul>
            </div>
          )}
          {tech.length > 0 && (
            <div className="rounded-3xl border border-slate-200 p-7">
              <h2 className="flex items-center gap-2 text-lg font-semibold"><Code2 className="h-5 w-5 text-brand-500" />{t.caseStudy.tech}</h2>
              <ul className="mt-4 flex flex-wrap gap-2" dir="ltr">
                {tech.map((x) => <li key={x} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{x}</li>)}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {others.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="mb-10 text-3xl font-bold">{t.caseStudy.next}</h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{others.map((x) => <CaseStudyCard key={x.id} cs={x} locale={locale} t={t} />)}</div>
          </div>
        </section>
      )}
      <CtaBanner locale={locale} t={t} c={c} />
    </>
  );
}
