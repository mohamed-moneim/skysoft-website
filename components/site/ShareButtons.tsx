"use client";

import { useState } from "react";
import { Link2, Check } from "lucide-react";
import { WhatsAppIcon } from "./Brand";

const icons: Record<string, string> = {
  linkedin: "M6.9 21H3.2V9h3.7v12ZM5 7.4a2.1 2.1 0 1 1 0-4.3 2.1 2.1 0 0 1 0 4.3ZM21 21h-3.7v-5.8c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.3V9h3.5v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.5 4.4 5.6V21Z",
  facebook: "M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4Z",
  x: "M17.8 3h3.1l-6.7 7.6L22 21h-6.2l-4.8-6.3L5.4 21H2.3l7.2-8.2L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z",
};

export default function ShareButtons({ url, title, label, copyLabel, copiedLabel }: { url: string; title: string; label: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const tt = encodeURIComponent(title);
  const links = [
    { key: "whatsapp", href: `https://wa.me/?text=${tt}%20${u}`, color: "hover:bg-[#25D366]" },
    { key: "linkedin", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, color: "hover:bg-[#0a66c2]" },
    { key: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, color: "hover:bg-[#1877f2]" },
    { key: "x", href: `https://x.com/intent/post?url=${u}&text=${tt}`, color: "hover:bg-black" },
  ];
  const btn = "grid h-11 w-11 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-transparent hover:text-white";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="me-1 font-semibold text-navy-900">{label}</span>
      {links.map((l) => (
        <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.key} className={`${btn} ${l.color}`}>
          {l.key === "whatsapp" ? <WhatsAppIcon className="h-5 w-5" /> : <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true"><path d={icons[l.key]} /></svg>}
        </a>
      ))}
      <button type="button" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        className={`${btn} hover:bg-brand-600`} aria-label={copyLabel} title={copied ? copiedLabel : copyLabel}>
        {copied ? <Check className="h-5 w-5" /> : <Link2 className="h-5 w-5" />}
      </button>
      {copied && <span className="text-sm font-medium text-emerald-600" role="status">{copiedLabel}</span>}
    </div>
  );
}
