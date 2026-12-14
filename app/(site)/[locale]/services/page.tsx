import { Globe, Apple, Sparkles } from "lucide-react";
import { PageHero, ServicesGrid, Process, Pillars, CtaBanner, SectionHeader, AndroidIcon, Faq } from "@/components/site/Sections";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "/services", title: c.services_title, description: c.services_intro, siteName: c.site_name });
}

export default async function ServicesPage({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  const platforms = [
    { icon: <Globe className="h-6 w-6" />, label: c.service_web_title },
    { icon: <AndroidIcon className="h-6 w-6" />, label: c.service_android_title },
    { icon: <Apple className="h-6 w-6" />, label: c.service_ios_title },
    { icon: <Sparkles className="h-6 w-6" />, label: c.service_ai_title },
  ];
  return (
    <>
      <PageHero eyebrow={t.services.eyebrow} title={c.services_title} intro={c.services_intro} />

      <section className="relative z-10 mx-auto -mt-10 max-w-5xl px-5 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl shadow-navy-900/5 sm:grid-cols-4">
          {platforms.map((p) => (
            <div key={p.label} className="flex items-center justify-center gap-3 rounded-2xl px-3 py-4 font-semibold text-navy-900">
              <span className="text-brand-500">{p.icon}</span>{p.label}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <ServicesGrid c={c} detailed />
      </section>

      <section className="bg-slate-50 bg-dots py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader eyebrow={t.services.processEyebrow} title={c.process_title} />
          <Process c={c} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <SectionHeader eyebrow={c.site_name} title={c.why_title} />
        <Pillars c={c} />
      </section>

      <div className="bg-slate-50"><Faq c={c} t={t} /></div>

      <CtaBanner locale={locale} t={t} c={c} />
    </>
  );
}
