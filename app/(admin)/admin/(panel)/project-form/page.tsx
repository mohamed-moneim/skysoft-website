import PageTitle from "@/components/admin/PageTitle";
import BriefOptionsEditor from "@/components/admin/BriefOptions";
import { requireFullAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import type { BriefOption } from "@/lib/data";

export default async function ProjectFormAdmin() {
  await requireFullAdmin();
  const options = await query<BriefOption>("SELECT * FROM brief_options ORDER BY kind, sort_order, id");
  return (
    <>
      <PageTitle title="Project Form" sub="Choices visitors see on the Contact page when they describe their project. Changes are live immediately." />
      <BriefOptionsEditor options={options} />
    </>
  );
}
