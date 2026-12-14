import PageTitle from "@/components/admin/PageTitle";
import ContentForm from "@/components/admin/ContentForm";
import { requireFullAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { CONTENT_GROUPS } from "@/lib/content-defaults";

export default async function ContentAdmin() {
  await requireFullAdmin();
  const rows = await query<{ key: string; value_en: string; value_ar: string }>("SELECT key, value_en, value_ar FROM site_settings");
  const values = Object.fromEntries(rows.map((r) => [r.key, { en: r.value_en, ar: r.value_ar }]));
  return (
    <>
      <PageTitle title="Website Content" sub="Edit the text that appears on the website, in English and Arabic." />
      <ContentForm groups={CONTENT_GROUPS} values={values} />
    </>
  );
}
