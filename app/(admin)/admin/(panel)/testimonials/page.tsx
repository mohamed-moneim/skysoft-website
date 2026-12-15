/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Plus, Pencil, EyeOff, Star } from "lucide-react";
import PageTitle, { Flash, SampleBadge } from "@/components/admin/PageTitle";
import { DeleteButton } from "@/components/admin/ui";
import { requireFullAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Testimonial } from "@/lib/data";
import { deleteTestimonialAction } from "@/app/(admin)/admin/actions";

export default async function TestimonialsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  await requireFullAdmin();
  const sp = await searchParams;
  const items = await query<Testimonial>("SELECT * FROM testimonials ORDER BY sort_order, id");
  return (
    <>
      <PageTitle title="Testimonials" sub="Shown on the home and case studies pages (the section is hidden when empty)."
        action={<Link href="/admin/testimonials/new" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> New testimonial</Link>} />
      <Flash show={!!sp.saved}>Testimonial saved.</Flash>
      <Flash show={!!sp.deleted}>Testimonial deleted.</Flash>
      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((x) => (
          <article key={x.id} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {x.avatar_url ? <img src={x.avatar_url} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-gradient font-bold text-white">{x.name.charAt(0)}</span>}
                <div>
                  <p className="flex items-center gap-2 font-semibold">{x.name}{x.is_sample && <SampleBadge />} {!x.is_published && <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"><EyeOff className="h-3 w-3" />Hidden</span>}</p>
                  <p className="text-sm text-muted">{x.role_en}</p>
                </div>
              </div>
              <span className="flex text-amber-400">{Array.from({ length: x.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span>
            </div>
            <p className="mt-4 line-clamp-3 text-slate-700">&ldquo;{x.quote_en}&rdquo;</p>
            <div className="mt-4 flex justify-end gap-1">
              <Link href={`/admin/testimonials/${x.id}`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50"><Pencil className="h-4 w-4" /> Edit</Link>
              <DeleteButton action={deleteTestimonialAction} id={x.id} />
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="rounded-2xl bg-white p-12 text-center text-muted shadow-sm lg:col-span-2">No testimonials yet. Ask a happy client for a short quote and add it here.</p>}
      </div>
    </>
  );
}
