import { PageHero, CaseStudyCard, CtaBanner, ClientsStrip, Testimonials } from "@/components/site/Sections";
import { getClients, getPublishedCaseStudies, getTestimonials } from "@/lib/data";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "/case-studies", title: t.caseStudies.title, description: t.caseStudies.intro, siteName: c.site_name });
}

export default async function CaseStudiesPage({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  const [cases, clients, testimonials] = await Promise.all([getPublishedCaseStudies(), getClients(), getTestimonials()]);
  return (
    <>
      <PageHero eyebrow={t.caseStudies.eyebrow} title={t.caseStudies.title} intro={t.caseStudies.intro} />
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        {cases.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-slate-300 p-16 text-center text-muted">{t.caseStudies.empty}</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((cs) => <CaseStudyCard key={cs.id} cs={cs} locale={locale} t={t} />)}
          </div>
        )}
      </section>
      <ClientsStrip clients={clients} t={t} />
      <Testimonials items={testimonials} locale={locale} t={t} />
      <CtaBanner locale={locale} t={t} c={c} />
    </>
  );
}
