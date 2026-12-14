"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, Trash2, Upload, Loader2, X } from "lucide-react";
import { uploadImage } from "./ui";

export function CopyUrlButton({ url }: { url: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={async () => { await navigator.clipboard.writeText(url.startsWith("/") ? location.origin + url : url); setOk(true); setTimeout(() => setOk(false), 1500); }}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50">
      {ok ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {ok ? "Copied" : "Copy URL"}
    </button>
  );
}

export function MediaDeleteButton({ action, url }: { action: (f: FormData) => Promise<void>; url: string }) {
  const [armed, setArmed] = useState(false);
  return (
    <form action={action} className="inline-flex items-center gap-1">
      <input type="hidden" name="url" value={url} />
      {armed ? (
        <>
          <button className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700">Delete forever</button>
          <button type="button" onClick={() => setArmed(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Cancel"><X className="h-4 w-4" /></button>
        </>
      ) : (
        <button type="button" onClick={() => setArmed(true)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete</button>
      )}
    </form>
  );
}

export function MediaUploader() {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();
  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setErr("");
    try {
      for (const f of Array.from(files)) await uploadImage(f);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }
  return (
    <div className="flex items-center gap-3">
      {err && <span className="text-sm text-red-600">{err}</span>}
      <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload images
      </button>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}
