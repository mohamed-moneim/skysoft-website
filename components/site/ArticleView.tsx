/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowLeft, CalendarDays, UserRound, Clock3, Languages, Eye } from "lucide-react";
import { PostCard } from "./Sections";
import ShareButtons from "./ShareButtons";
import { getLivePostSlugExists, getPublishedPosts, readingMinutes, type BlogPost } from "@/lib/data";
import { formatDate, getDictionary, siteUrl, type Locale } from "@/lib/i18n";

/** Full article page body — shared by the public article page and the admin preview. */
export default async function ArticleView({ post, locale, preview = false }: { post: BlogPost; locale: Locale; preview?: boolean }) {
  const t = getDictionary(locale);
  const other: Locale = locale === "ar" ? "en" : "ar";
  const [moreAll, hasTranslation] = await Promise.all([
    getPublishedPosts(locale, 4),
    post.translation_slug ? getLivePostSlugExists(other, post.translation_slug) : Promise.resolve(false),
  ]);
  const more = moreAll.filter((p) => p.id !== post.id).slice(0, 3);
  const url = `${siteUrl()}/${locale}/blog/${encodeURIComponent(post.slug)}`;
  const image = post.cover_image_url ? (post.cover_image_url.startsWith("http") ? post.cover_image_url : `${siteUrl()}${post.cover_image_url}`) : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image,
    datePublished: post.published_at,
    dateModified: new Date(post.updated_at).toISOString(),
    inLanguage: locale,
    articleSection: post.category || undefined,
    keywords: post.seo_keywords || undefined,
    author: { "@type": "Person", name: post.author },
    publisher: { "@id": `${siteUrl()}/#organization` },
    mainEntityOfPage: url,
  };

  return (
    <>
      {!preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      {preview && (
        <div className="sticky top-[72px] z-30 flex items-center justify-center gap-2 bg-amber-400 px-4 py-2 text-sm font-semibold text-navy-950">
          <Eye className="h-4 w-4" /> {t.blogX.preview} ({post.status})
        </div>
      )}
      <article>
        <header className="relative overflow-hidden bg-navy-950 text-white">
          <div className="absolute inset-0 bg-grid" />
          <div className="absolute -top-32 end-0 h-80 w-80 rounded-full bg-brand-500/30 blur-[100px]" />
          <div className={`relative mx-auto max-w-3xl px-5 pt-16 lg:px-0 ${post.cover_image_url ? "pb-36" : "pb-16"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/${locale}/blog`} className="inline-flex items-center gap-2 text-sm font-medium text-sky-cyan hover:text-white">
                <ArrowLeft className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} /> {t.blog.back}
              </Link>
              {post.category && (
                <Link href={`/${locale}/blog?category=${encodeURIComponent(post.category)}`} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20">
                  {post.category}
                </Link>
              )}
            </div>
            <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-300">
              <span className="flex items-center gap-2"><UserRound className="h-4 w-4 text-sky-cyan" />{t.common.by} {post.author}</span>
              <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-sky-cyan" /><time dateTime={post.published_at}>{formatDate(post.published_at, locale)}</time></span>
              <span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-sky-cyan" />{readingMinutes(post.content_html)} {t.blogX.minRead}</span>
            </div>
            {hasTranslation && (
              <Link href={`/${other}/blog/${encodeURIComponent(post.translation_slug!)}`} hrefLang={other}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:border-sky-cyan hover:text-sky-cyan">
                <Languages className="h-4 w-4" /> {t.blogX.otherLang}
              </Link>
            )}
          </div>
        </header>

        {post.cover_image_url && (
          <div className="relative mx-auto -mt-24 max-w-4xl px-5 lg:px-0">
            <img src={post.cover_image_url} alt={post.cover_image_alt || post.title} className="aspect-[16/8] w-full rounded-3xl object-cover shadow-2xl shadow-navy-900/20" />
          </div>
        )}

        <div
          className="article-body prose prose-lg prose-slate mx-auto max-w-3xl px-5 py-14 prose-headings:font-bold prose-headings:text-navy-900 prose-a:text-brand-600 prose-blockquote:border-brand-500 prose-img:mx-auto lg:px-0"
          dangerouslySetInnerHTML={{ __html: post.content_html }}
        />

        <div className="mx-auto max-w-3xl border-t border-slate-200 px-5 pb-16 pt-8 lg:px-0">
          <ShareButtons url={url} title={post.title} label={t.blogX.share} copyLabel={t.blogX.copy} copiedLabel={t.blogX.copied} />
        </div>
      </article>

      {more.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="mb-10 text-3xl font-bold">{t.blog.related}</h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => <PostCard key={p.id} post={p} locale={locale} t={t} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
