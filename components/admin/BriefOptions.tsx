"use client";

import { saveBriefOptionAction, deleteBriefOptionAction, type FormState } from "@/app/(admin)/admin/actions";
import type { BriefOption, BriefKind } from "@/lib/data";
import { Alert, DeleteButton, SubmitButton, inputCls, useFormAction } from "./ui";

const small = `${inputCls} py-2 text-sm`;

function Row({ o }: { o: BriefOption }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveBriefOptionAction);
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <form onSubmit={onSubmit} className="grid items-center gap-2 md:grid-cols-[110px_1fr_1fr_70px_80px_auto]">
        <input type="hidden" name="id" value={o.id} />
        <input type="hidden" name="kind" value={o.kind} />
        <code className="truncate rounded bg-slate-100 px-2 py-1.5 text-xs text-slate-600" title="Stored code (can't change)">{o.value}</code>
        <input name="label_en" defaultValue={o.label_en} className={small} aria-label="English label" />
        <input name="label_ar" defaultValue={o.label_ar} className={small} dir="rtl" aria-label="Arabic label" />
        <input name="sort_order" type="number" defaultValue={o.sort_order} className={small} aria-label="Order" />
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="is_active" defaultChecked={o.is_active} className="h-4 w-4 accent-brand-600" /> Show</label>
        <SubmitButton pending={pending} className="px-3 py-1.5 text-sm">Save</SubmitButton>
      </form>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-xs">{state?.ok && <span className="text-emerald-600">Saved ✓</span>}{state?.error && <span className="text-red-600">{state.error}</span>}</span>
        <DeleteButton action={deleteBriefOptionAction} id={o.id} />
      </div>
    </div>
  );
}

function AddRow({ kind }: { kind: BriefKind }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveBriefOptionAction);
  return (
    <form onSubmit={(e) => { onSubmit(e); e.currentTarget.reset(); }} className="mt-3 rounded-xl bg-slate-50 p-3">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="is_active" value="on" />
      <div className="grid items-center gap-2 md:grid-cols-[110px_1fr_1fr_70px_auto]">
        <input name="value" placeholder="code (auto)" className={small} dir="ltr" />
        <input name="label_en" placeholder="English label" required className={small} />
        <input name="label_ar" placeholder="النص بالعربية" required className={small} dir="rtl" />
        <input name="sort_order" type="number" placeholder="Order" className={small} />
        <SubmitButton pending={pending} className="px-3 py-1.5 text-sm">+ Add</SubmitButton>
      </div>
      <div className="mt-2"><Alert state={state} /></div>
    </form>
  );
}

const TITLES: Record<BriefKind, [string, string]> = {
  service: ["Services (\"What do you need?\")", "Visitors can pick several."],
  budget: ["Budget ranges", "Shown as a dropdown. \"Not sure yet\" is always available."],
  timeline: ["Timelines", "Shown as a dropdown. \"Flexible\" is always available."],
};

export default function BriefOptionsEditor({ options }: { options: BriefOption[] }) {
  return (
    <div className="space-y-6">
      {(["service", "budget", "timeline"] as BriefKind[]).map((kind) => (
        <section key={kind} className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">{TITLES[kind][0]}</h2>
          <p className="mb-4 text-sm text-muted">{TITLES[kind][1]}</p>
          <div className="hidden gap-2 px-0.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid md:grid-cols-[110px_1fr_1fr_70px_80px_auto]">
            <span>Code</span><span>English</span><span>العربية</span><span>Order</span><span>Visible</span><span />
          </div>
          {options.filter((o) => o.kind === kind).map((o) => <Row key={o.id} o={o} />)}
          <AddRow kind={kind} />
        </section>
      ))}
    </div>
  );
}
