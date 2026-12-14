"use client";

import { useState } from "react";
import { saveContentAction, type FormState } from "@/app/(admin)/admin/actions";
import type { ContentGroup } from "@/lib/content-defaults";
import { Alert, SubmitButton, inputCls, useFormAction } from "./ui";

type Values = Record<string, { en: string; ar: string }>;

export default function ContentForm({ groups, values }: { groups: ContentGroup[]; values: Values }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveContentAction);
  const [active, setActive] = useState(groups[0].id);

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <nav className="flex gap-1 overflow-x-auto lg:sticky lg:top-6 lg:flex-col lg:self-start">
        {groups.map((g) => (
          <button key={g.id} type="button" onClick={() => setActive(g.id)}
            className={`shrink-0 rounded-lg px-3.5 py-2.5 text-start text-sm font-medium transition ${active === g.id ? "bg-white text-brand-600 shadow-sm" : "text-slate-600 hover:text-navy-900"}`}>
            {g.title}
          </button>
        ))}
      </nav>

      <div className="min-w-0 space-y-4">
        <Alert state={state} />
        {groups.map((g) => (
          // All groups stay in the DOM (hidden) so one Save stores everything.
          <section key={g.id} className={`rounded-2xl bg-white p-6 shadow-sm ${active === g.id ? "" : "hidden"}`}>
            <h2 className="mb-1 text-lg font-semibold">{g.title}</h2>
            <p className="mb-6 text-sm text-muted">Leave a field empty to use the default text.</p>
            <div className="space-y-6">
              {g.fields.map((f) => {
                const v = values[f.key] ?? { en: "", ar: "" };
                const Tag = f.type === "textarea" ? "textarea" : "input";
                const rows = f.type === "textarea" ? (f.en.length > 1000 ? 20 : f.en.length > 200 ? 7 : 3) : undefined;
                return (
                  <div key={f.key}>
                    <p className="mb-2 text-sm font-semibold text-slate-700">{f.label}</p>
                    {f.shared ? (
                      <Tag name={`${f.key}__shared`} defaultValue={v.en} placeholder={f.en} rows={rows} className={inputCls} dir="ltr" />
                    ) : (
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">English</span>
                          <Tag name={`${f.key}__en`} defaultValue={v.en} placeholder={f.en} rows={rows} className={inputCls} dir="ltr" />
                        </div>
                        <div>
                          <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">العربية</span>
                          <Tag name={`${f.key}__ar`} defaultValue={v.ar} placeholder={f.ar} rows={rows} className={inputCls} dir="rtl" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton pending={pending} className="px-8 py-3 shadow-lg">Save website content</SubmitButton>
        </div>
      </div>
    </form>
  );
}
