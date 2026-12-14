import { notFound } from "next/navigation";
import PageTitle from "@/components/admin/PageTitle";
import { TestimonialForm } from "@/components/admin/ProofForms";
import { requireFullAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import type { Testimonial } from "@/lib/data";

export default async function EditTestimonial({ params }: { params: Promise<{ id: string }> }) {
  await requireFullAdmin();
  const item = await queryOne<Testimonial>("SELECT * FROM testimonials WHERE id = $1", [Number((await params).id) || 0]);
  if (!item) notFound();
  return (<><PageTitle title="Edit testimonial" sub={item.name} /><TestimonialForm item={item} /></>);
}
