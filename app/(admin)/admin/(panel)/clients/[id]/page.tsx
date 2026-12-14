import { notFound } from "next/navigation";
import PageTitle from "@/components/admin/PageTitle";
import { ClientForm } from "@/components/admin/ProofForms";
import { requireFullAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import type { Client } from "@/lib/data";

export default async function EditClient({ params }: { params: Promise<{ id: string }> }) {
  await requireFullAdmin();
  const item = await queryOne<Client>("SELECT * FROM clients WHERE id = $1", [Number((await params).id) || 0]);
  if (!item) notFound();
  return (<><PageTitle title="Edit client" sub={item.name} /><ClientForm item={item} /></>);
}
