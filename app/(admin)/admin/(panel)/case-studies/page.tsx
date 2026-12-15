/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Plus, Pencil, ExternalLink, EyeOff } from "lucide-react";
import PageTitle, { Flash, SampleBadge } from "@/components/admin/PageTitle";
import { DeleteButton } from "@/components/admin/ui";
import { requireFullAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import type { CaseStudy } from "@/lib/data";
import { deleteCaseStudyAction } from "@/app/(admin)/admin/actions";

export default async function CaseStudiesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  await requireFullAdmin();
  const sp = await searchParams;
  const items = await query<CaseStudy>("SELECT * FROM case_studies ORDER BY sort_order ASC, created_at DESC");
  return (
    <>
      <PageTitle title="Case Studies" sub={`${items.length} total · shown on the website in this order`}
        action={<Link href="/admin/case-studies/new" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> New case study</Link>} />
      <Flash show={!!sp.saved}>Case study saved.</Flash>
      <Flash show={!!sp.deleted}>Case study deleted.</Flash>
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr><th className="px-5 py-3">Project</th><th className="hidden px-5 py-3 md:table-cell">Arabic title</th><th className="hidden px-5 py-3 sm:table-cell">Order</th><th className="px-5 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-4">
                    <img src={c.image_url} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold">{c.title_en}{c.is_sample && <SampleBadge />} {!c.is_published && <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"><EyeOff className="h-3 w-3" />Hidden</span>}</p>
                      {c.link && <a href={c.link} target="_blank" className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline">{c.link.replace(/^https?:\/\//, "").slice(0, 40)} <ExternalLink className="h-3 w-3" /></a>}
                    </div>
                  </div>
                </td>
                <td className="hidden px-5 py-3 md:table-cell" dir="rtl">{c.title_ar}</td>
                <td className="hidden px-5 py-3 sm:table-cell">{c.sort_order}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/case-studies/${c.id}`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-brand-600 hover:bg-brand-50"><Pencil className="h-4 w-4" /> Edit</Link>
                    <DeleteButton action={deleteCaseStudyAction} id={c.id} />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={4} className="px-5 py-12 text-center text-muted">No case studies yet. Create your first one.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
