/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Plus, Pencil, EyeOff } from "lucide-react";
import PageTitle, { Flash, SampleBadge } from "@/components/admin/PageTitle";
import { DeleteButton } from "@/components/admin/ui";
import { requireFullAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Client } from "@/lib/data";
import { deleteClientAction } from "@/app/(admin)/admin/actions";

export default async function ClientsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  await requireFullAdmin();
  const sp = await searchParams;
  const items = await query<Client>("SELECT * FROM clients ORDER BY sort_order, id");
  return (
    <>
      <PageTitle title="Client Logos" sub="A strip of client logos under the home page hero (hidden when empty)."
        action={<Link href="/admin/clients/new" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add client</Link>} />
      <Flash show={!!sp.saved}>Client saved.</Flash>
      <Flash show={!!sp.deleted}>Client deleted.</Flash>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((x) => (
          <article key={x.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm">
            <div className="grid h-24 place-items-center rounded-xl bg-slate-50 p-4"><img src={x.logo_url} alt={x.name} className="max-h-full max-w-full object-contain" /></div>
            <p className="mt-3 flex items-center gap-2 font-semibold">{x.name}{x.is_sample && <SampleBadge />} {!x.is_published && <EyeOff className="h-4 w-4 text-slate-400" />}</p>
            <div className="mt-3 flex justify-end gap-1">
              <Link href={`/admin/clients/${x.id}`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50"><Pencil className="h-4 w-4" /> Edit</Link>
              <DeleteButton action={deleteClientAction} id={x.id} />
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="rounded-2xl bg-white p-12 text-center text-muted shadow-sm sm:col-span-2 xl:col-span-4">No client logos yet.</p>}
      </div>
    </>
  );
}
