/* eslint-disable @next/next/no-img-element */
import { MapPin, Target, Eye } from "lucide-react";
import { PageHero, Pillars, CtaBanner, SectionHeader, StreamLinesBlock } from "@/components/site/Sections";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "/about", title: c.about_title, description: c.about_body.split("\n")[0], siteName: c.site_name });
}

export default async function AboutPage({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  return (
    <>
      <PageHero eyebrow={t.about.eyebrow} title={c.about_title} />

      <section className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-24 lg:grid-cols-[1.2fr_1fr] lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-600">
            <MapPin className="h-4 w-4" /> {t.about.location}
          </span>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
            {c.about_body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
        <StreamLinesBlock />
      </section>

      <section className="bg-slate-50 bg-dots py-24">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 md:grid-cols-2 lg:px-8">
          {[
            { icon: <Target className="h-6 w-6" />, title: c.mission_title, text: c.mission_text },
            { icon: <Eye className="h-6 w-6" />, title: c.vision_title, text: c.vision_text },
          ].map((b) => (
            <div key={b.title} className="rounded-3xl border border-slate-200 bg-white p-10">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-white">{b.icon}</div>
              <h2 className="mt-6 text-2xl font-bold">{b.title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <SectionHeader eyebrow={t.about.values} title={c.why_title} />
        <Pillars c={c} />
      </section>

      <CtaBanner locale={locale} t={t} c={c} />
    </>
  );
}
