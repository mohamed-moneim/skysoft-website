/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

export function Logo({ href, light = false, size = "md" }: { href: string; light?: boolean; size?: "md" | "lg" }) {
  const h = size === "lg" ? "h-10" : "h-8";
  return (
    <Link href={href} className="flex items-center gap-2.5 shrink-0" aria-label="Sky Soft">
      <img src="/brand/cloud.png" alt="" className={`${h} w-auto`} width={568} height={292} />
      <span dir="ltr" className={`font-[Poppins] text-xl tracking-tight leading-none ${light ? "text-white" : "text-navy-900"}`}>
        <span className="font-bold">SKY</span> <span className={`font-normal ${light ? "text-sky-cyan" : "text-brand-500"}`}>SOFT</span>
      </span>
    </Link>
  );
}

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.003 3C8.832 3 3 8.83 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16 29c7.17 0 13-5.83 13-13S23.17 3 16.003 3Zm0 23.8c-1.98 0-3.92-.53-5.61-1.54l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.76 10.76 0 0 1 5.2 16c0-5.96 4.85-10.8 10.8-10.8 5.96 0 10.8 4.84 10.8 10.8 0 5.95-4.84 10.8-10.8 10.8Zm5.93-8.09c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.28-.19.22-.38.24-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.87-1.62-1.93-1.81-2.26-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.27-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.14 1.33 3.36c.16.22 2.3 3.5 5.56 4.91.78.34 1.38.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" />
    </svg>
  );
}

/** Decorative "data streams" lines with circuit dots, echoing the logo mark. */
export function StreamLines({ className = "" }: { className?: string }) {
  const lines = [
    { y: 40, x1: 30, x2: 260, d: 0 },
    { y: 78, x1: 0, x2: 330, d: 0.6 },
    { y: 116, x1: 50, x2: 380, d: 1.2 },
    { y: 154, x1: 10, x2: 290, d: 0.3 },
    { y: 192, x1: 70, x2: 240, d: 0.9 },
  ];
  return (
    <svg viewBox="0 0 400 230" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0">
          <stop offset="0" stopColor="#15c0e8" />
          <stop offset="1" stopColor="#0d71fc" />
        </linearGradient>
      </defs>
      {lines.map((l, i) => (
        <g key={i}>
          <line x1={l.x1} y1={l.y} x2={l.x2} y2={l.y} stroke="url(#sl)" strokeWidth="5" strokeLinecap="round" opacity=".35" />
          <line
            x1={l.x1} y1={l.y} x2={l.x2} y2={l.y} stroke="url(#sl)" strokeWidth="5" strokeLinecap="round"
            strokeDasharray="30 90" className="animate-flow" style={{ animationDelay: `${l.d}s` }}
          />
          <circle cx={l.x1} cy={l.y} r="8" stroke="#15c0e8" strokeWidth="4" fill="#0a1b33" />
        </g>
      ))}
    </svg>
  );
}

const SOCIAL_PATHS: Record<string, string> = {
  facebook: "M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4Z",
  instagram: "M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2Zm6.1-8.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21.4 8.1c-.1-1.6-.4-3-1.6-4.1-1.1-1.1-2.5-1.5-4.1-1.6-1.6-.1-6.5-.1-8.1 0-1.6.1-3 .4-4.1 1.6C2.4 5.1 2 6.5 2 8.1c-.1 1.6-.1 6.5 0 8.1.1 1.6.4 3 1.6 4.1 1.1 1.1 2.5 1.5 4.1 1.6 1.6.1 6.5.1 8.1 0 1.6-.1 3-.4 4.1-1.6 1.1-1.1 1.5-2.5 1.6-4.1.1-1.6.1-6.5-.1-8.1Zm-2.1 9.8a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.3.4-5.4.4s-4.2.1-5.4-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7a3.3 3.3 0 0 1 1.9-1.9C7.8 4.1 10.8 4.2 12 4.2s4.2-.1 5.4.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7Z",
  linkedin: "M6.9 21H3.2V9h3.7v12ZM5 7.4a2.1 2.1 0 1 1 0-4.3 2.1 2.1 0 0 1 0 4.3ZM21 21h-3.7v-5.8c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.3V9h3.5v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.5 4.4 5.6V21Z",
  x: "M17.8 3h3.1l-6.7 7.6L22 21h-6.2l-4.8-6.3L5.4 21H2.3l7.2-8.2L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z",
  tiktok: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7l-.8-.1a5.7 5.7 0 1 0 5.7 5.7V9a7.4 7.4 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5Z",
};

export function SocialLinks({ c, className = "" }: { c: Record<string, string>; className?: string }) {
  const items = Object.keys(SOCIAL_PATHS).filter((k) => /^https?:\/\//.test(c[`social_${k}`] || ""));
  if (!items.length) return null;
  return (
    <ul className={`flex gap-2 ${className}`}>
      {items.map((k) => (
        <li key={k}>
          <a href={c[`social_${k}`]} target="_blank" rel="noopener noreferrer" aria-label={k}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-slate-300 transition hover:border-sky-cyan hover:text-sky-cyan">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true"><path d={SOCIAL_PATHS[k]} /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export const socialUrls = (c: Record<string, string>) =>
  Object.keys(SOCIAL_PATHS).map((k) => c[`social_${k}`]).filter((u) => /^https?:\/\//.test(u || ""));
