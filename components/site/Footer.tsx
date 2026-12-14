import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { Logo, SocialLinks, WhatsAppIcon } from "./Brand";
import type { Dictionary, Locale } from "@/lib/i18n";

export default function Footer({ locale, t, c }: { locale: Locale; t: Dictionary; c: Record<string, string> }) {
  const year = new Date().getFullYear();
  const links = [
    { href: `/${locale}/services`, label: t.nav.services },
    { href: `/${locale}/case-studies`, label: t.nav.caseStudies },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/blog`, label: t.nav.blog },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ];
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-slate-300">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1.2fr] lg:px-8">
        <div>
          <Logo href={`/${locale}`} light />
          <p className="mt-5 max-w-sm leading-relaxed text-slate-400">{c.footer_text}</p>
          <SocialLinks c={c} className="mt-6" />
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-widest text-white">{t.footer.quickLinks}</h3>
          <ul className="mt-5 space-y-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-sky-cyan">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-widest text-white">{t.footer.contact}</h3>
          <ul className="mt-5 space-y-4">
            <li><a href={`tel:${c.contact_phone}`} className="flex items-center gap-3 hover:text-sky-cyan"><Phone className="h-4 w-4 text-sky-cyan" /><span dir="ltr">{c.contact_phone}</span></a></li>
            <li><a href={`https://wa.me/${c.contact_whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-sky-cyan"><WhatsAppIcon className="h-4 w-4 text-sky-cyan" />{t.contact.whatsapp}</a></li>
            <li><a href={`mailto:${c.contact_email}`} className="flex items-center gap-3 hover:text-sky-cyan"><Mail className="h-4 w-4 text-sky-cyan" />{c.contact_email}</a></li>
            <li className="flex items-center gap-3"><MapPin className="h-4 w-4 text-sky-cyan" />{c.contact_address}</li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-slate-500 lg:px-8">
          <p>© {year} {c.site_name}. {t.footer.rights}</p>
          <Link href={`/${locale}/privacy`} className="hover:text-sky-cyan">{t.legal.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
