import { PageHero } from "@/components/site/Sections";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "/privacy", title: t.legal.privacy, description: c.privacy_body.split("\n")[0].slice(0, 160), siteName: c.site_name });
}

/** Renders the simple text format used in the admin panel: "## Heading" lines and blank-line paragraphs. */
function renderBlocks(text: string) {
  return text.split(/\n\s*\n/).map((block, i) => {
    const b = block.trim();
    if (b.startsWith("## ")) return <h2 key={i}>{b.slice(3)}</h2>;
    return <p key={i} className="whitespace-pre-line">{b}</p>;
  });
}

export default async function PrivacyPage({ params }: LocaleParams) {
  const { t, c } = await resolvePage(params);
  return (
    <>
      <PageHero eyebrow={c.site_name} title={t.legal.privacy} intro={`${t.legal.updated}: ${c.privacy_updated}`} />
      <article className="prose prose-lg prose-slate mx-auto max-w-3xl px-5 py-16 prose-headings:text-navy-900 lg:px-0">{renderBlocks(c.privacy_body)}</article>
    </>
  );
}
