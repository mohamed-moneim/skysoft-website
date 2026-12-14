import PageTitle from "@/components/admin/PageTitle";
import { ClientForm } from "@/components/admin/ProofForms";
import { requireFullAdmin } from "@/lib/auth";

export default async function NewClient() {
  await requireFullAdmin();
  return (<><PageTitle title="Add client logo" /><ClientForm /></>);
}
