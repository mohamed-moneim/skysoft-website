"use client";

import Link from "next/link";
import { useState } from "react";
import { saveCaseStudyAction, type FormState } from "@/app/(admin)/admin/actions";
import type { CaseStudy } from "@/lib/data";
import { makeSlug } from "@/lib/slug";
import { Alert, Field, GalleryField, ImageField, SubmitButton, inputCls, useFormAction } from "./ui";

export default function CaseStudyForm({ item }: { item?: CaseStudy }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveCaseStudyAction);
  const [titleEn, setTitleEn] = useState(item?.title_en ?? "");
  const [slug, setSlug] = useState(item?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!item);
  const finalSlug = slugTouched ? slug : makeSlug(titleEn);
  const v = (k: keyof CaseStudy) => (item?.[k] as string | null | undefined) ?? "";

  const pair = (key: string, labelEn: string, labelAr: string, rows: number, required = false, hint?: string) => (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label={`${labelEn}${required ? " *" : ""}`} hint={hint}>
        <textarea name={`${key}_en`} defaultValue={v(`${key}_en` as keyof CaseStudy)} required={required} rows={rows} className={inputCls} />
      </Field>
      <div dir="rtl">
        <Field label={`${labelAr}${required ? " *" : ""}`}>
          <textarea name={`${key}_ar`} defaultValue={v(`${key}_ar` as keyof CaseStudy)} required={required} rows={rows} className={inputCls} />
        </Field>
      </div>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_360px]">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="min-w-0 space-y-6">
        <Alert state={state} />
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Card (shown on the case studies list)</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title (English) *"><input name="title_en" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} required className={inputCls} /></Field>
            <div dir="rtl"><Field label="العنوان (عربي) *"><input name="title_ar" defaultValue={item?.title_ar} required className={inputCls} /></Field></div>
          </div>
          {pair("description", "Short description", "وصف مختصر", 4, true)}
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <div>
            <h2 className="font-semibold">Detail page</h2>
            <p className="text-sm text-muted">All optional — sections you leave empty are hidden. Missing Arabic falls back to English.</p>
          </div>
          {pair("challenge", "The challenge", "التحدي", 4)}
          {pair("solution", "Our solution", "الحل", 4)}
          {pair("results", "Results", "النتائج", 4, false, "one per line")}
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <ImageField name="image_url" defaultValue={item?.image_url} label="Main image" required />
          <Field label="Project link" hint="optional"><input name="link" type="url" defaultValue={item?.link ?? ""} placeholder="https://" dir="ltr" className={inputCls} /></Field>
          <Field label="Client name" hint="optional"><input name="client_name" defaultValue={v("client_name")} className={inputCls} dir="auto" /></Field>
          <Field label="Technologies" hint="comma separated"><input name="tech" defaultValue={v("tech")} placeholder="Next.js, Flutter, PostgreSQL" className={inputCls} dir="ltr" /></Field>
          <Field label="URL slug" hint="auto from English title"><input name="slug" value={finalSlug} onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }} className={`${inputCls} font-mono text-sm`} dir="ltr" /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Sort order" hint="lower first"><input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} className={inputCls} /></Field>
            <label className="mt-7 flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? true} className="h-4 w-4 accent-brand-600" /> Visible</label>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <GalleryField name="gallery" defaultValue={item?.gallery ?? []} label="Screenshots gallery" />
        </div>
        <div className="flex gap-3 xl:sticky xl:top-6">
          <SubmitButton pending={pending} className="flex-1">{item ? "Save changes" : "Create case study"}</SubmitButton>
          {item?.slug && <a href={`/en/case-studies/${item.slug}`} target="_blank" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium hover:bg-slate-50">View</a>}
          <Link href="/admin/case-studies" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium hover:bg-slate-50">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
