import { Hero, Pillars, ServicesGrid, CaseStudyCard, PostCard, CtaBanner, SectionHeader, ViewAll, ClientsStrip, Testimonials } from "@/components/site/Sections";
import { getClients, getPublishedCaseStudies, getPublishedPosts, getTestimonials } from "@/lib/data";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "", title: `${c.site_name} — ${c.site_tagline}`, description: c.seo_description, siteName: c.site_name });
}

export default async function HomePage({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  const [cases, posts, clients, testimonials] = await Promise.all([getPublishedCaseStudies(3), getPublishedPosts(locale, 3), getClients(), getTestimonials()]);

  return (
    <>
      <Hero locale={locale} t={t} c={c} />
      <ClientsStrip clients={clients} t={t} />

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <SectionHeader eyebrow={t.home.servicesEyebrow} title={c.services_title} intro={c.services_intro} action={<ViewAll href={`/${locale}/services`} label={t.common.learnMore} locale={locale} />} />
        <ServicesGrid c={c} />
      </section>

      <section className="bg-slate-50 bg-dots py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader eyebrow={c.site_name} title={c.why_title} />
          <Pillars c={c} />
        </div>
      </section>

      {cases.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <SectionHeader eyebrow={t.home.workEyebrow} title={t.home.workTitle} action={<ViewAll href={`/${locale}/case-studies`} label={t.common.viewAll} locale={locale} />} />
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((cs) => <CaseStudyCard key={cs.id} cs={cs} locale={locale} t={t} />)}
          </div>
        </section>
      )}

      <Testimonials items={testimonials} locale={locale} t={t} />

      {posts.length > 0 && (
        <section className="bg-slate-50 py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeader eyebrow={t.home.blogEyebrow} title={t.home.blogTitle} action={<ViewAll href={`/${locale}/blog`} label={t.common.viewAll} locale={locale} />} />
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => <PostCard key={p.id} post={p} locale={locale} t={t} />)}
            </div>
          </div>
        </section>
      )}

      <CtaBanner locale={locale} t={t} c={c} />
    </>
  );
}
