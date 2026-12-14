"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { FlaskConical, Loader2 } from "lucide-react";

function Confirm() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
      {pending && <Loader2 className="h-4 w-4 animate-spin" />} Yes, delete all sample data
    </button>
  );
}

export default function RemoveSamples({ counts, action }: { counts: Record<string, number>; action: () => Promise<void> }) {
  const [armed, setArmed] = useState(false);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (!total) return null;
  const parts = Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${k}`);
  return (
    <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex flex-wrap items-start gap-4">
        <FlaskConical className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-amber-900">Sample (dummy) content is live on your website</p>
          <p className="mt-1 text-sm text-amber-800">
            {parts.join(" · ")}. Replace it with real projects, testimonials and logos before launch — fake reviews can mislead customers.
            Editing a sample item turns it into your own content, so it won&apos;t be removed.
          </p>
        </div>
        <form action={action} className="flex items-center gap-2">
          {armed ? (
            <>
              <Confirm />
              <button type="button" onClick={() => setArmed(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100">Cancel</button>
            </>
          ) : (
            <button type="button" onClick={() => setArmed(true)} className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100">Remove all sample data</button>
          )}
        </form>
      </div>
    </div>
  );
}
