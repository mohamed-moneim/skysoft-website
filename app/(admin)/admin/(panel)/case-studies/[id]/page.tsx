import { notFound } from "next/navigation";
import PageTitle from "@/components/admin/PageTitle";
import CaseStudyForm from "@/components/admin/CaseStudyForm";
import { requireFullAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import type { CaseStudy } from "@/lib/data";

export default async function EditCaseStudy({ params }: { params: Promise<{ id: string }> }) {
  await requireFullAdmin();
  const item = await queryOne<CaseStudy>("SELECT * FROM case_studies WHERE id = $1", [Number((await params).id) || 0]);
  if (!item) notFound();
  return (<><PageTitle title="Edit case study" sub={item.title_en} /><CaseStudyForm item={item} /></>);
}
