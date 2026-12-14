import { notFound } from "next/navigation";
import ArticleView from "@/components/site/ArticleView";
import { getContent, getLivePostSlugExists, getPublishedPost } from "@/lib/data";
import { isLocale, siteUrl, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = await getPublishedPost(locale, decodeURIComponent(slug));
  if (!post) notFound();
  return { locale: locale as Locale, post };
}

export async function generateMetadata({ params }: Props) {
  const { locale, post } = await load(params);
  const c = await getContent(locale);
  const meta = buildMetadata({
    locale,
    path: `/blog/${post.slug}`,
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    keywords: post.seo_keywords,
    image: post.cover_image_url,
    siteName: c.site_name,
    type: "article",
    publishedTime: post.published_at,
    modifiedTime: new Date(post.updated_at).toISOString(),
    authors: [post.author],
    translated: false,
  });
  // hreflang link to the translated article, when one is set and published
  const other: Locale = locale === "ar" ? "en" : "ar";
  if (post.translation_slug && (await getLivePostSlugExists(other, post.translation_slug))) {
    meta.alternates = {
      ...meta.alternates,
      languages: { [locale]: `${siteUrl()}/${locale}/blog/${post.slug}`, [other]: `${siteUrl()}/${other}/blog/${post.translation_slug}` },
    };
  }
  return meta;
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, post } = await load(params);
  return <ArticleView post={post} locale={locale} />;
}
