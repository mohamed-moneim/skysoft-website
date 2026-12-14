"use client";

import Link from "next/link";
import { saveClientAction, saveTestimonialAction, type FormState } from "@/app/(admin)/admin/actions";
import type { Client, Testimonial } from "@/lib/data";
import { Alert, Field, ImageField, SubmitButton, inputCls, useFormAction } from "./ui";

export function TestimonialForm({ item }: { item?: Testimonial }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveTestimonialAction);
  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="space-y-6">
        <Alert state={state} />
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <Field label="Client name *"><input name="name" defaultValue={item?.name} required className={inputCls} dir="auto" /></Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Role / company (English)"><input name="role_en" defaultValue={item?.role_en} placeholder="CEO, Acme Logistics" className={inputCls} /></Field>
            <div dir="rtl"><Field label="المنصب / الشركة (عربي)"><input name="role_ar" defaultValue={item?.role_ar} className={inputCls} /></Field></div>
            <Field label="Testimonial (English) *"><textarea name="quote_en" defaultValue={item?.quote_en} required rows={6} className={inputCls} /></Field>
            <div dir="rtl"><Field label="الرأي (عربي) *"><textarea name="quote_ar" defaultValue={item?.quote_ar} required rows={6} className={inputCls} /></Field></div>
          </div>
          <p className="text-sm text-muted">Only publish real testimonials you have the client&apos;s permission to use.</p>
        </div>
      </div>
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <ImageField name="avatar_url" defaultValue={item?.avatar_url ?? ""} label="Photo (optional)" />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Rating">
              <select name="rating" defaultValue={item?.rating ?? 5} className={inputCls}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}</select>
            </Field>
            <Field label="Sort order"><input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} className={inputCls} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? true} className="h-4 w-4 accent-brand-600" /> Show on website</label>
        </div>
        <div className="flex gap-3">
          <SubmitButton pending={pending} className="flex-1">{item ? "Save changes" : "Add testimonial"}</SubmitButton>
          <Link href="/admin/testimonials" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium hover:bg-slate-50">Cancel</Link>
        </div>
      </div>
    </form>
  );
}

export function ClientForm({ item }: { item?: Client }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveClientAction);
  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-6">
      {item && <input type="hidden" name="id" value={item.id} />}
      <Alert state={state} />
      <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <Field label="Client name *"><input name="name" defaultValue={item?.name} required className={inputCls} dir="auto" /></Field>
        <ImageField name="logo_url" defaultValue={item?.logo_url ?? ""} label="Logo (PNG with transparent background works best)" required />
        <Field label="Website" hint="optional"><input name="website" type="url" defaultValue={item?.website ?? ""} placeholder="https://" className={inputCls} dir="ltr" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Sort order"><input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} className={inputCls} /></Field>
          <label className="mt-7 flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? true} className="h-4 w-4 accent-brand-600" /> Visible</label>
        </div>
      </div>
      <div className="flex gap-3">
        <SubmitButton pending={pending}>{item ? "Save changes" : "Add client"}</SubmitButton>
        <Link href="/admin/clients" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium hover:bg-slate-50">Cancel</Link>
      </div>
    </form>
  );
}
