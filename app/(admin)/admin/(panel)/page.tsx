import Link from "next/link";
import { Briefcase, Newspaper, Inbox, PenSquare, Plus } from "lucide-react";
import PageTitle, { Flash } from "@/components/admin/PageTitle";
import RemoveSamples from "@/components/admin/RemoveSamples";
import { removeSampleDataAction } from "@/app/(admin)/admin/actions";
import { requireFullAdmin } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";
import { formatDate } from "@/lib/i18n";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ samples?: string }> }) {
  const s = await requireFullAdmin();
  const stats = await queryOne<{ cases: number; en: number; ar: number; drafts: number; unread: number }>(`
    SELECT (SELECT count(*)::int FROM case_studies) AS cases,
           (SELECT count(*)::int FROM blog_posts WHERE locale='en') AS en,
           (SELECT count(*)::int FROM blog_posts WHERE locale='ar') AS ar,
           (SELECT count(*)::int FROM blog_posts WHERE status='draft') AS drafts,
           (SELECT count(*)::int FROM contact_messages WHERE is_read=false) AS unread`);
  const recent = await query<{ id: number; title: string; locale: string; status: string; published_at: string }>(
    "SELECT id, title, locale, status, published_at FROM blog_posts ORDER BY updated_at DESC LIMIT 5"
  );
  const samples = await queryOne<Record<string, number>>(`
    SELECT (SELECT count(*)::int FROM case_studies WHERE is_sample) AS "case studies",
           (SELECT count(*)::int FROM blog_posts WHERE is_sample) AS "articles",
           (SELECT count(*)::int FROM testimonials WHERE is_sample) AS "testimonials",
           (SELECT count(*)::int FROM clients WHERE is_sample) AS "client logos",
           (SELECT count(*)::int FROM contact_messages WHERE is_sample) AS "messages"`);
  const removed = (await searchParams).samples === "removed";
  const cards = [
    { label: "Case studies", value: stats!.cases, icon: Briefcase, href: "/admin/case-studies" },
    { label: "English articles", value: stats!.en, icon: Newspaper, href: "/admin/blog?lang=en" },
    { label: "Arabic articles", value: stats!.ar, icon: Newspaper, href: "/admin/blog?lang=ar" },
    { label: "Unread messages", value: stats!.unread, icon: Inbox, href: "/admin/messages" },
  ];
  return (
    <>
      <PageTitle title={`Welcome back, ${s.name}`} sub="Here's what's on your website right now." />
      <Flash show={removed}>All sample data was removed. Your website now shows only your own content.</Flash>
      <RemoveSamples counts={samples ?? {}} action={removeSampleDataAction} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href} className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between text-muted"><span className="text-sm font-medium">{label}</span><Icon className="h-5 w-5 text-brand-500" /></div>
            <p className="mt-3 text-3xl font-bold text-navy-900">{value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Recently edited articles</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {recent.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                <Link href={`/admin/blog/${p.id}`} className="truncate font-medium hover:text-brand-600" dir="auto">{p.title}</Link>
                <span className="flex shrink-0 items-center gap-2 text-xs">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold uppercase">{p.locale}</span>
                  <span className={`rounded px-1.5 py-0.5 font-semibold ${p.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{p.status}</span>
                  <span className="text-muted">{formatDate(p.published_at, "en")}</span>
                </span>
              </li>
            ))}
            {recent.length === 0 && <li className="py-3 text-sm text-muted">No articles yet.</li>}
          </ul>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Quick actions</h2>
          <div className="mt-4 grid gap-2">
            <Link href="/admin/blog/new?lang=en" className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium hover:border-brand-500"><Plus className="h-4 w-4 text-brand-500" /> New English article</Link>
            <Link href="/admin/blog/new?lang=ar" className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium hover:border-brand-500"><Plus className="h-4 w-4 text-brand-500" /> New Arabic article</Link>
            <Link href="/admin/case-studies/new" className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium hover:border-brand-500"><Plus className="h-4 w-4 text-brand-500" /> New case study</Link>
            <Link href="/admin/content" className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium hover:border-brand-500"><PenSquare className="h-4 w-4 text-brand-500" /> Edit website text</Link>
          </div>
          {stats!.drafts > 0 && <p className="mt-4 text-sm text-amber-700">{stats!.drafts} draft article(s) waiting to be published.</p>}
        </section>
      </div>
    </>
  );
}
