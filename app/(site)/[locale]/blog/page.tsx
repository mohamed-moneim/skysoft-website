import Link from "next/link";
import { PageHero, PostCard } from "@/components/site/Sections";
import { getCategories, getPostsPage } from "@/lib/data";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

type Props = LocaleParams & { searchParams: Promise<{ page?: string; category?: string }> };

export async function generateMetadata({ params, searchParams }: Props) {
  const { locale, t, c } = await resolvePage(params);
  const cat = (await searchParams).category;
  return buildMetadata({ locale, path: "/blog", title: cat ? `${cat} — ${t.blog.title}` : t.blog.title, description: t.blog.intro, siteName: c.site_name });
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { locale, t } = await resolvePage(params);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const category = sp.category?.trim() || null;
  const [{ posts, totalPages }, categories] = await Promise.all([getPostsPage(locale, page, category), getCategories(locale)]);
  const href = (cat: string | null, n = 1) => {
    const q = new URLSearchParams();
    if (cat) q.set("category", cat);
    if (n > 1) q.set("page", String(n));
    const s = q.toString();
    return `/${locale}/blog${s ? `?${s}` : ""}`;
  };
  const chip = (active: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-navy-900 text-white" : "border border-slate-200 text-slate-600 hover:border-brand-500 hover:text-brand-600"}`;

  return (
    <>
      <PageHero eyebrow={t.blog.eyebrow} title={t.blog.title} intro={t.blog.intro} />
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        {categories.length > 0 && (
          <nav className="mb-10 flex flex-wrap gap-2" aria-label="Categories">
            <Link href={href(null)} className={chip(!category)}>{t.blogX.all}</Link>
            {categories.map((cat) => <Link key={cat} href={href(cat)} className={chip(cat === category)}>{cat}</Link>)}
          </nav>
        )}
        {posts.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-slate-300 p-16 text-center text-muted">{t.blog.empty}</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} locale={locale} t={t} />)}
          </div>
        )}
        {totalPages > 1 && (
          <nav className="mt-14 flex justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href(category, n)} aria-current={n === page ? "page" : undefined}
                className={`grid h-11 w-11 place-items-center rounded-full font-semibold ${n === page ? "bg-navy-900 text-white" : "border border-slate-200 hover:border-brand-500"}`}>
                {n}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </>
  );
}
