/* eslint-disable @next/next/no-img-element */
import PageTitle from "@/components/admin/PageTitle";
import { CopyUrlButton, MediaDeleteButton, MediaUploader } from "@/components/admin/MediaTools";
import { requireAdmin } from "@/lib/auth";
import { listMedia } from "@/lib/media";
import { deleteMediaAction } from "@/app/(admin)/admin/actions";

const kb = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);

export default async function MediaAdmin() {
  await requireAdmin();
  const items = await listMedia();
  const total = items.reduce((a, b) => a + b.bytes, 0);
  const unused = items.filter((x) => !x.used).length;
  return (
    <>
      <PageTitle title="Media Library" sub={`${items.length} images · ${kb(total)} total · ${unused} not used anywhere`} action={<MediaUploader />} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {items.map((m) => (
          <article key={m.url} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <a href={m.url} target="_blank" className="block bg-[conic-gradient(#f1f5f9_25%,#fff_0_50%,#f1f5f9_0_75%,#fff_0)] bg-[length:16px_16px]">
              <img src={m.url} alt={m.name} loading="lazy" className="aspect-[4/3] w-full object-contain" />
            </a>
            <div className="p-4">
              <p className="truncate text-sm font-medium" title={m.name}>{m.name}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                <span>{kb(m.bytes)}</span>·<span>{new Date(m.created_at).toLocaleDateString("en-GB")}</span>
                <span className={`ms-auto rounded px-1.5 py-0.5 font-semibold ${m.used ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{m.used ? "In use" : "Unused"}</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <CopyUrlButton url={m.url} />
                {!m.used && <MediaDeleteButton action={deleteMediaAction} url={m.url} />}
              </div>
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="rounded-2xl bg-white p-12 text-center text-muted shadow-sm sm:col-span-2 lg:col-span-3">No uploaded images yet.</p>}
      </div>
    </>
  );
}
