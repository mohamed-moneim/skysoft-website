"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Eye, History, X } from "lucide-react";
import { savePostAction, type FormState } from "@/app/(admin)/admin/actions";
import type { BlogPost } from "@/lib/data";
import { makeSlug } from "@/lib/slug";
import RichEditor from "./RichEditor";
import { Alert, Field, ImageField, SubmitButton, inputCls, useFormAction } from "./ui";

type Values = Record<string, string>;
type Props = {
  post?: BlogPost;
  locale: "en" | "ar";
  defaultAuthor: string;
  siteUrl: string;
  categories: string[];
  otherLangPosts: { slug: string; title: string }[];
};

const FIELDS = ["title", "excerpt", "content_html", "seo_title", "seo_keywords", "seo_description", "status", "published_at", "author", "slug", "cover_image_url", "cover_image_alt", "category", "translation_slug"];

/**
 * Article editor with local autosave: every few seconds the form is saved in the browser,
 * so a closed tab or lost connection never loses work. Restore it from the banner.
 */
export default function PostForm(props: Props) {
  const { post, locale, defaultAuthor } = props;
  const storageKey = `skysoft-draft:${post ? post.id : `new-${locale}`}`;
  const fromPost: Values = {
    title: post?.title ?? "", excerpt: post?.excerpt ?? "", content_html: post?.content_html ?? "",
    seo_title: post?.seo_title ?? "", seo_keywords: post?.seo_keywords ?? "", seo_description: post?.seo_description ?? "",
    status: post?.status ?? "draft", published_at: post?.published_at ?? new Date().toISOString().slice(0, 10),
    author: post?.author ?? defaultAuthor, slug: post?.slug ?? "", cover_image_url: post?.cover_image_url ?? "",
    cover_image_alt: post?.cover_image_alt ?? "", category: post?.category ?? "", translation_slug: post?.translation_slug ?? "",
  };
  const [init, setInit] = useState<Values>(fromPost);
  const [version, setVersion] = useState(0);
  const [draft, setDraft] = useState<{ savedAt: number; values: Values } | null>(null);

  // Offer to restore a newer local draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const d = JSON.parse(raw) as { savedAt: number; values: Values };
      const serverTime = post ? new Date(post.updated_at).getTime() : 0;
      const differs = FIELDS.some((f) => (d.values[f] ?? "") !== (fromPost[f] ?? ""));
      if (d.savedAt > serverTime && differs) setDraft(d);
      else localStorage.removeItem(storageKey);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {draft && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <History className="h-5 w-5 shrink-0" />
          <span className="flex-1">You have unsaved changes from {new Date(draft.savedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} stored in this browser.</span>
          <button type="button" onClick={() => { setInit({ ...fromPost, ...draft.values }); setVersion((v) => v + 1); setDraft(null); }} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-white hover:bg-amber-600">Restore</button>
          <button type="button" onClick={() => { localStorage.removeItem(storageKey); setDraft(null); }} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-medium hover:bg-amber-100"><X className="h-4 w-4" /> Discard</button>
        </div>
      )}
      <PostFormInner key={version} {...props} init={init} storageKey={storageKey} pausedAutosave={!!draft} />
    </>
  );
}

function PostFormInner({ post, locale, siteUrl, categories, otherLangPosts, init, storageKey, pausedAutosave }: Props & { init: Values; storageKey: string; pausedAutosave: boolean }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(savePostAction);
  const formRef = useRef<HTMLFormElement>(null);
  const stayRef = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);
  const [title, setTitle] = useState(init.title);
  const [slug, setSlug] = useState(init.slug);
  const [slugTouched, setSlugTouched] = useState(!!init.slug);
  const [seoTitle, setSeoTitle] = useState(init.seo_title);
  const [seoDesc, setSeoDesc] = useState(init.seo_description);
  const [excerpt, setExcerpt] = useState(init.excerpt);
  const [savedLocally, setSavedLocally] = useState<number | null>(null);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const finalSlug = slugTouched ? slug : makeSlug(title);
  const previewTitle = seoTitle || title || "Article title";
  const previewDesc = seoDesc || excerpt || "Meta description shown on Google search results.";

  const snapshot = (): Values => {
    const fd = new FormData(formRef.current!);
    return Object.fromEntries(FIELDS.map((f) => [f, String(fd.get(f) ?? "")]));
  };
  const isDirty = () => !!formRef.current && FIELDS.some((f) => snapshot()[f] !== (init[f] ?? ""));

  // Autosave to the browser every 4 seconds while there are changes
  useEffect(() => {
    if (pausedAutosave) return;
    const id = setInterval(() => {
      if (!formRef.current || submitting.current) return;
      if (isDirty()) {
        localStorage.setItem(storageKey, JSON.stringify({ savedAt: Date.now(), values: snapshot() }));
        setSavedLocally(Date.now());
      }
    }, 4000);
    const warn = (e: BeforeUnloadEvent) => { if (!submitting.current && isDirty()) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => { clearInterval(id); window.removeEventListener("beforeunload", warn); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pausedAutosave]);

  useEffect(() => { if (state?.error) submitting.current = false; }, [state]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    submitting.current = true;
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    if (stayRef.current) stayRef.current.value = submitter?.dataset.stay ? "1" : "0";
    localStorage.removeItem(storageKey);
    onSubmit(e);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="_stay" ref={stayRef} defaultValue="0" />

      <div className="min-w-0 space-y-6">
        <Alert state={state} />
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm" dir={dir}>
          <Field label={locale === "ar" ? "عنوان المقال *" : "Title *"}>
            <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} required className={`${inputCls} text-lg font-semibold`} />
          </Field>
          <Field label={locale === "ar" ? "مقتطف (يظهر في قائمة المقالات)" : "Excerpt (shown on the blog list)"} hint={`${excerpt.length}/500`}>
            <textarea name="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={500} rows={2} className={inputCls} />
          </Field>
          <div>
            <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700">
              {locale === "ar" ? "المحتوى *" : "Content *"}
              {savedLocally && <span className="text-xs font-normal text-slate-400" dir="ltr">Autosaved in browser {new Date(savedLocally).toLocaleTimeString("en-GB", { timeStyle: "short" })}</span>}
            </span>
            <RichEditor name="content_html" defaultValue={init.content_html} dir={dir} />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">SEO</h2>
          <div className="rounded-xl border border-slate-200 p-4" dir={dir}>
            <p className="text-xs text-slate-500" dir="ltr">{siteUrl}/{locale}/blog/{finalSlug || "…"}</p>
            <p className="mt-1 truncate text-lg text-[#1a0dab]">{previewTitle} | Sky Soft</p>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{previewDesc}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2" dir={dir}>
            <Field label="SEO title" hint={`${seoTitle.length}/60`}><input name="seo_title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title} className={inputCls} /></Field>
            <Field label="Keywords" hint="comma separated"><input name="seo_keywords" defaultValue={init.seo_keywords} className={inputCls} /></Field>
            <Field label="Meta description" hint={`${seoDesc.length}/160`} className="md:col-span-2">
              <textarea name="seo_description" value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} rows={2} placeholder="Defaults to the excerpt" className={inputCls} />
            </Field>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Language</span>
            <span className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">{locale === "ar" ? "العربية (AR)" : "English (EN)"}</span>
          </div>
          <Field label="Status">
            <select name="status" defaultValue={init.status} className={inputCls}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <Field label="Publish date" hint="future date = scheduled"><input type="date" name="published_at" defaultValue={init.published_at} className={inputCls} /></Field>
          <Field label="Writer"><input name="author" defaultValue={init.author} required className={inputCls} dir="auto" /></Field>
          <Field label="Category" hint="optional">
            <input name="category" defaultValue={init.category} list="post-categories" placeholder={locale === "ar" ? "مثال: تطبيقات الجوال" : "e.g. Mobile apps"} className={inputCls} dir={dir} />
            <datalist id="post-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="URL slug" hint="auto from title">
            <input name="slug" value={finalSlug} onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }} className={`${inputCls} font-mono text-sm`} dir="auto" />
          </Field>
          <Field label={locale === "ar" ? "Same article in English" : "Same article in Arabic"} hint="optional">
            <select name="translation_slug" defaultValue={init.translation_slug} className={inputCls} dir="auto">
              <option value="">— None —</option>
              {otherLangPosts.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          </Field>
        </div>
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <ImageField name="cover_image_url" defaultValue={init.cover_image_url} label="Cover image" />
          <Field label="Cover image alt text" hint="for SEO & accessibility"><input name="cover_image_alt" defaultValue={init.cover_image_alt} className={inputCls} dir={dir} /></Field>
        </div>
        <div className="space-y-3 xl:sticky xl:top-6">
          <div className="flex gap-3">
            <SubmitButton pending={pending} className="flex-1">{post ? "Save article" : "Create article"}</SubmitButton>
            <Link href={`/admin/blog?lang=${locale}`} className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium hover:bg-slate-50">Cancel</Link>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={pending} data-stay="1"
              className="flex-1 rounded-lg border border-brand-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-60">
              Save &amp; keep editing
            </button>
            {post && (
              <a href={`/${locale}/blog/preview/${post.id}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50">
                <Eye className="h-4 w-4" /> Preview
              </a>
            )}
          </div>
          {post && <p className="text-xs text-muted">Preview shows the last saved version.</p>}
        </div>
      </div>
    </form>
  );
}
