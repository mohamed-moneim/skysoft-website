"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { useRef, useState } from "react";
import {
  Bold, Italic, Underline, Strikethrough, Heading2, Heading3, List, ListOrdered, Quote, Code2, Link2, ImagePlus,
  AlignLeft, AlignCenter, AlignRight, Undo2, Redo2, Minus, FileCode2, Check, X, Loader2,
} from "lucide-react";
import { uploadImage } from "./ui";

/**
 * WYSIWYG article editor. The HTML is kept in a hidden input called `name`
 * and sanitized again on the server before it is saved to the database.
 */
export default function RichEditor({ name, defaultValue = "", dir = "ltr" }: { name: string; defaultValue?: string; dir?: "ltr" | "rtl" }) {
  const [html, setHtml] = useState(defaultValue);
  const [source, setSource] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true } }),
      Image,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: dir === "rtl" ? "ابدأ كتابة المقال هنا…" : "Start writing your article…" }),
    ],
    content: defaultValue,
    editorProps: { attributes: { class: "tiptap article-body prose prose-slate max-w-none px-6 py-5", dir } },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });

  function toggleSource() {
    if (source && editor) editor.commands.setContent(html);
    setSource(!source);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10">
      <input type="hidden" name={name} value={html} />
      <Toolbar editor={editor} source={source} onToggleSource={toggleSource} />
      {source ? (
        <textarea value={html} onChange={(e) => setHtml(e.target.value)} dir="ltr" spellCheck={false}
          className="block min-h-[420px] w-full bg-navy-950 p-5 font-mono text-sm leading-relaxed text-sky-100 outline-none" />
      ) : (
        <EditorContent editor={editor} />
      )}
    </div>
  );
}

function Btn({ on, active, title, children, disabled }: { on: () => void; active?: boolean; title: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={on} title={title} aria-label={title} disabled={disabled}
      className={`grid h-8 w-8 place-items-center rounded-md transition disabled:opacity-30 ${active ? "bg-brand-100 text-brand-700" : "text-slate-600 hover:bg-slate-200"}`}>
      {children}
    </button>
  );
}

function Toolbar({ editor, source, onToggleSource }: { editor: Editor | null; source: boolean; onToggleSource: () => void }) {
  const [mode, setMode] = useState<null | "link" | "image">(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const i = "h-4 w-4";
  const e = editor;
  const off = !e || source;

  function apply() {
    if (!e) return;
    if (mode === "link") {
      if (value) e.chain().focus().extendMarkRange("link").setLink({ href: value }).run();
      else e.chain().focus().unsetLink().run();
    } else if (mode === "image" && value) {
      e.chain().focus().setImage({ src: value, alt: "" }).run();
    }
    setMode(null);
    setValue("");
  }

  async function onFile(f?: File) {
    if (!f || !e) return;
    setBusy(true);
    setErr("");
    try {
      const url = await uploadImage(f);
      e.chain().focus().setImage({ src: url, alt: f.name.replace(/\.[^.]+$/, "") }).run();
    } catch (err) {
      setErr((err as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50">
      <div className="flex flex-wrap items-center gap-0.5 p-1.5" dir="ltr">
        <Btn title="Bold" on={() => e?.chain().focus().toggleBold().run()} active={e?.isActive("bold")} disabled={off}><Bold className={i} /></Btn>
        <Btn title="Italic" on={() => e?.chain().focus().toggleItalic().run()} active={e?.isActive("italic")} disabled={off}><Italic className={i} /></Btn>
        <Btn title="Underline" on={() => e?.chain().focus().toggleUnderline().run()} active={e?.isActive("underline")} disabled={off}><Underline className={i} /></Btn>
        <Btn title="Strikethrough" on={() => e?.chain().focus().toggleStrike().run()} active={e?.isActive("strike")} disabled={off}><Strikethrough className={i} /></Btn>
        <span className="mx-1 h-6 w-px bg-slate-300" />
        <Btn title="Heading 2" on={() => e?.chain().focus().toggleHeading({ level: 2 }).run()} active={e?.isActive("heading", { level: 2 })} disabled={off}><Heading2 className={i} /></Btn>
        <Btn title="Heading 3" on={() => e?.chain().focus().toggleHeading({ level: 3 }).run()} active={e?.isActive("heading", { level: 3 })} disabled={off}><Heading3 className={i} /></Btn>
        <Btn title="Bullet list" on={() => e?.chain().focus().toggleBulletList().run()} active={e?.isActive("bulletList")} disabled={off}><List className={i} /></Btn>
        <Btn title="Numbered list" on={() => e?.chain().focus().toggleOrderedList().run()} active={e?.isActive("orderedList")} disabled={off}><ListOrdered className={i} /></Btn>
        <Btn title="Quote" on={() => e?.chain().focus().toggleBlockquote().run()} active={e?.isActive("blockquote")} disabled={off}><Quote className={i} /></Btn>
        <Btn title="Code block" on={() => e?.chain().focus().toggleCodeBlock().run()} active={e?.isActive("codeBlock")} disabled={off}><Code2 className={i} /></Btn>
        <Btn title="Divider" on={() => e?.chain().focus().setHorizontalRule().run()} disabled={off}><Minus className={i} /></Btn>
        <span className="mx-1 h-6 w-px bg-slate-300" />
        <Btn title="Align left" on={() => e?.chain().focus().setTextAlign("left").run()} active={e?.isActive({ textAlign: "left" })} disabled={off}><AlignLeft className={i} /></Btn>
        <Btn title="Align center" on={() => e?.chain().focus().setTextAlign("center").run()} active={e?.isActive({ textAlign: "center" })} disabled={off}><AlignCenter className={i} /></Btn>
        <Btn title="Align right" on={() => e?.chain().focus().setTextAlign("right").run()} active={e?.isActive({ textAlign: "right" })} disabled={off}><AlignRight className={i} /></Btn>
        <span className="mx-1 h-6 w-px bg-slate-300" />
        <Btn title="Link" on={() => { setMode(mode === "link" ? null : "link"); setValue(e?.getAttributes("link").href || ""); }} active={e?.isActive("link") || mode === "link"} disabled={off}><Link2 className={i} /></Btn>
        <Btn title="Upload image" on={() => fileRef.current?.click()} disabled={off || busy}>{busy ? <Loader2 className={`${i} animate-spin`} /> : <ImagePlus className={i} />}</Btn>
        <button type="button" disabled={off} onClick={() => { setMode(mode === "image" ? null : "image"); setValue(""); }} className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-30">Image URL</button>
        <span className="mx-1 h-6 w-px bg-slate-300" />
        <Btn title="Undo" on={() => e?.chain().focus().undo().run()} disabled={off}><Undo2 className={i} /></Btn>
        <Btn title="Redo" on={() => e?.chain().focus().redo().run()} disabled={off}><Redo2 className={i} /></Btn>
        <button type="button" onClick={onToggleSource} className={`ms-auto inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${source ? "bg-navy-900 text-white" : "text-slate-600 hover:bg-slate-200"}`}>
          <FileCode2 className="h-4 w-4" /> HTML
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(ev) => onFile(ev.target.files?.[0])} />
      </div>
      {err && <p className="border-t border-slate-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      {mode && (
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white p-2" dir="ltr">
          <input autoFocus value={value} onChange={(ev) => setValue(ev.target.value)} onKeyDown={(ev) => { if (ev.key === "Enter") { ev.preventDefault(); apply(); } }}
            placeholder={mode === "link" ? "https://example.com (leave empty to remove link)" : "https://…/image.jpg"} className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-brand-500" />
          <button type="button" onClick={apply} className="rounded-md bg-brand-600 p-1.5 text-white"><Check className="h-4 w-4" /></button>
          <button type="button" onClick={() => setMode(null)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}
