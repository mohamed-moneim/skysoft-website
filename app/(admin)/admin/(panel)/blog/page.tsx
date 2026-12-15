import Link from "next/link";
import { Plus, Pencil, Eye } from "lucide-react";
import PageTitle, { Flash, SampleBadge } from "@/components/admin/PageTitle";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { formatDate } from "@/lib/i18n";
import { deletePostAction } from "@/app/(admin)/admin/actions";

type Row = { id: number; slug: string; title: string; author: string; status: string; published_at: string; is_sample: boolean };

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ lang?: string; saved?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const lang = sp.lang === "ar" ? "ar" : "en";
  const posts = await query<Row>("SELECT id, slug, title, author, status, published_at, is_sample FROM blog_posts WHERE locale = $1 ORDER BY published_at DESC, id DESC", [lang]);
  const counts = await query<{ locale: string; n: number }>("SELECT locale, count(*)::int AS n FROM blog_posts GROUP BY locale");
  const n = (l: string) => counts.find((c) => c.locale === l)?.n ?? 0;

  return (
    <>
      <PageTitle title="Blog Articles" sub="Arabic and English articles are separate — each language has its own posts."
        action={<Link href={`/admin/blog/new?lang=${lang}`} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> New {lang === "ar" ? "Arabic" : "English"} article</Link>} />
      <Flash show={!!sp.saved}>Article saved.</Flash>
      <Flash show={!!sp.deleted}>Article deleted.</Flash>

      <div className="mb-4 inline-flex rounded-xl bg-white p-1 shadow-sm">
        {(["en", "ar"] as const).map((l) => (
          <Link key={l} href={`/admin/blog?lang=${l}`} className={`rounded-lg px-4 py-2 text-sm font-semibold ${lang === l ? "bg-navy-900 text-white" : "text-slate-600 hover:text-navy-900"}`}>
            {l === "en" ? "English" : "العربية"} <span className="ms-1 opacity-60">{n(l)}</span>
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr><th className="px-5 py-3">Title</th><th className="hidden px-5 py-3 md:table-cell">Writer</th><th className="hidden px-5 py-3 sm:table-cell">Date</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {posts.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60">
                <td className="max-w-md px-5 py-3.5 font-semibold" dir={lang === "ar" ? "rtl" : "ltr"}>{p.title}{p.is_sample && <SampleBadge />}</td>
                <td className="hidden px-5 py-3.5 md:table-cell" dir="auto">{p.author}</td>
                <td className="hidden whitespace-nowrap px-5 py-3.5 text-muted sm:table-cell">{formatDate(p.published_at, "en")}</td>
                <td className="px-5 py-3.5"><span className={`rounded-md px-2 py-1 text-xs font-semibold ${p.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{p.status}</span></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <a href={p.status === "published" ? `/${lang}/blog/${p.slug}` : `/${lang}/blog/preview/${p.id}`} target="_blank" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" title={p.status === "published" ? "View" : "Preview"}><Eye className="h-4 w-4" /></a>
                    <Link href={`/admin/blog/${p.id}`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-brand-600 hover:bg-brand-50"><Pencil className="h-4 w-4" /> Edit</Link>
                    <DeleteButton action={deletePostAction} id={p.id} />
                  </div>
                </td>
              </tr>
            ))}
            {posts.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-muted">No {lang === "ar" ? "Arabic" : "English"} articles yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
