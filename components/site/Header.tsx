"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Globe } from "lucide-react";
import { Logo } from "./Brand";
import type { Dictionary, Locale } from "@/lib/i18n";

export default function Header({ locale, t }: { locale: Locale; t: Dictionary }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const other: Locale = locale === "ar" ? "en" : "ar";

  const links = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/services`, label: t.nav.services },
    { href: `/${locale}/case-studies`, label: t.nav.caseStudies },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/blog`, label: t.nav.blog },
  ];

  // Blog articles are different per language, so switching from an article goes to the other blog index.
  const rest = pathname.replace(/^\/(en|ar)/, "");
  const switchHref = `/${other}${rest.startsWith("/blog/") ? "/blog" : rest}`;
  const isActive = (href: string) => (href === `/${locale}` ? pathname === href : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 py-3 lg:px-8">
        <Logo href={`/${locale}`} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-[15px] font-medium transition ${
                isActive(l.href) ? "bg-brand-50 text-brand-600" : "text-slate-600 hover:text-navy-900"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href={switchHref} hrefLang={other} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 hover:text-brand-600">
            <Globe className="h-4 w-4" /> {t.langSwitch}
          </Link>
          <Link href={`/${locale}/contact`} className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-navy-900/20 transition hover:bg-brand-600">
            {t.nav.contact}
          </Link>
        </div>

        <button className="rounded-lg p-2 text-navy-900 lg:hidden" onClick={() => setOpen(!open)} aria-label={t.common.menu} aria-expanded={open}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-5 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {[...links, { href: `/${locale}/contact`, label: t.nav.contact }].map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`rounded-xl px-4 py-3 font-medium ${isActive(l.href) ? "bg-brand-50 text-brand-600" : "text-slate-700"}`}>
                {l.label}
              </Link>
            ))}
            <Link href={switchHref} onClick={() => setOpen(false)} className="mt-2 flex items-center gap-2 rounded-xl px-4 py-3 font-semibold text-brand-600">
              <Globe className="h-4 w-4" /> {t.langSwitch}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
