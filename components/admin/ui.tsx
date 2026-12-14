"use client";

/* eslint-disable @next/next/no-img-element */
import { startTransition, useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { ImageUp, Link2, Loader2, Trash2, X } from "lucide-react";

export const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex items-center justify-between gap-2 text-sm font-medium text-slate-700">
        {label}
        {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

/**
 * Server-action form handler that does NOT reset the form after submit
 * (React 19 resets forms using the `action` prop, which would wipe input on validation errors).
 */
export function useFormAction<S>(fn: (prev: S | null, form: FormData) => Promise<S | null>) {
  const [state, dispatch, pending] = useActionState<S | null, FormData>(fn, null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, onSubmit, pending };
}

export function SubmitButton({ children, className = "", pending: p }: { children: React.ReactNode; className?: string; pending?: boolean }) {
  const status = useFormStatus();
  const pending = p ?? status.pending;
  return (
    <button disabled={pending} className={`inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60 ${className}`}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />} {children}
    </button>
  );
}

export function Alert({ state }: { state: { error?: string; ok?: string } | null }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <div className={`rounded-lg px-4 py-3 text-sm font-medium ${state.error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
      {state.error || state.ok}
    </div>
  );
}

/** Two-step delete button: click once to arm, again to confirm. */
export function DeleteButton({ action, id, label = "Delete" }: { action: (f: FormData) => Promise<void>; id: number; label?: string }) {
  const [armed, setArmed] = useState(false);
  return (
    <form action={action} className="inline-flex items-center gap-1">
      <input type="hidden" name="id" value={id} />
      {armed ? (
        <>
          <button className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700">Confirm</button>
          <button type="button" onClick={() => setArmed(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Cancel"><X className="h-4 w-4" /></button>
        </>
      ) : (
        <button type="button" onClick={() => setArmed(true)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
          <Trash2 className="h-4 w-4" /> {label}
        </button>
      )}
    </form>
  );
}

/** Shrinks large photos in the browser before upload (keeps uploads under the 4 MB server limit). */
async function shrinkIfLarge(file: File): Promise<File> {
  const LIMIT = 3.5 * 1024 * 1024;
  if (file.size <= LIMIT || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
  return blob ? new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }) : file;
}

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", await shrinkIfLarge(file));
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed");
  return json.url as string;
}

/** Image picker: upload a file (stored in the DB) or paste an image URL. */
export function ImageField({ name, defaultValue = "", label = "Image", required = false }: { name: string; defaultValue?: string; label?: string; required?: boolean }) {
  const [url, setUrl] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(f?: File) {
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      setUrl(await uploadImage(f));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}{required && <span className="text-red-500"> *</span>}</span>
      <div className="overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
        {url ? (
          <div className="relative">
            <img src={url} alt="" className="aspect-[16/9] w-full object-cover" />
            <button type="button" onClick={() => setUrl("")} className="absolute end-2 top-2 rounded-lg bg-white/90 p-1.5 text-slate-700 shadow hover:bg-white" aria-label="Remove image"><X className="h-4 w-4" /></button>
          </div>
        ) : (
          <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 text-slate-500 hover:text-brand-600"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
            {busy ? <Loader2 className="h-8 w-8 animate-spin" /> : <ImageUp className="h-8 w-8" />}
            <span className="text-sm font-medium">{busy ? "Uploading…" : "Click or drop an image — auto-optimized"}</span>
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      <div className="mt-2 flex items-center gap-2">
        <Link2 className="h-4 w-4 shrink-0 text-slate-400" />
        <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className={`${inputCls} py-1.5 text-sm`} dir="ltr" />
      </div>
      {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
    </div>
  );
}

/** Multiple images (case-study screenshots). Stored as a JSON array in a hidden input. */
export function GalleryField({ name, defaultValue = [], label = "Gallery" }: { name: string; defaultValue?: string[]; label?: string }) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setErr("");
    try {
      for (const f of Array.from(files).slice(0, 12 - urls.length)) {
        const u = await uploadImage(f);
        setUrls((prev) => [...prev, u]);
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }
  const move = (i: number, d: number) => setUrls((p) => { const a = [...p]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });

  return (
    <div>
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700">{label}<span className="text-xs font-normal text-slate-400">{urls.length}/12</span></span>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <div className="grid grid-cols-3 gap-2">
        {urls.map((u, i) => (
          <div key={u + i} className="group relative overflow-hidden rounded-lg border border-slate-200">
            <img src={u} alt="" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1 opacity-0 transition group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} className="px-1.5 text-xs text-white" aria-label="Move left">◀</button>
              <button type="button" onClick={() => setUrls((p) => p.filter((_, j) => j !== i))} className="px-1.5 text-xs text-white" aria-label="Remove"><X className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => move(i, 1)} className="px-1.5 text-xs text-white" aria-label="Move right">▶</button>
            </div>
          </div>
        ))}
        {urls.length < 12 && (
          <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 hover:text-brand-600">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImageUp className="h-5 w-5" />} {busy ? "Uploading…" : "Add images"}
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
    </div>
  );
}
