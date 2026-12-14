import PageTitle from "@/components/admin/PageTitle";
import { TestimonialForm } from "@/components/admin/ProofForms";
import { requireFullAdmin } from "@/lib/auth";

export default async function NewTestimonial() {
  await requireFullAdmin();
  return (<><PageTitle title="New testimonial" /><TestimonialForm /></>);
}
