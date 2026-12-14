import { Phone, Mail, MapPin } from "lucide-react";
import { PageHero } from "@/components/site/Sections";
import { WhatsAppIcon } from "@/components/site/Brand";
import ContactForm from "./ContactForm";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { getBriefOptions } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "/contact", title: t.nav.contact, description: c.contact_intro, siteName: c.site_name });
}

export default async function ContactPage({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  const cards = [
    { icon: <Phone className="h-5 w-5" />, label: t.contact.phone, value: c.contact_phone, href: `tel:${c.contact_phone}`, ltr: true },
    { icon: <WhatsAppIcon className="h-5 w-5" />, label: t.contact.whatsapp, value: `+${c.contact_whatsapp}`, href: `https://wa.me/${c.contact_whatsapp}?text=${encodeURIComponent(c.whatsapp_message)}`, ltr: true, external: true },
    { icon: <Mail className="h-5 w-5" />, label: t.contact.email, value: c.contact_email, href: `mailto:${c.contact_email}`, ltr: true },
    { icon: <MapPin className="h-5 w-5" />, label: t.contact.address, value: c.contact_address },
  ];
  return (
    <>
      <PageHero eyebrow={t.contact.eyebrow} title={c.contact_title} intro={c.contact_intro} />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <div className="space-y-4">
          {cards.map((card) => {
            const inner = (
              <>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-white">{card.icon}</span>
                <span>
                  <span className="block text-sm text-muted">{card.label}</span>
                  <span className="block text-lg font-semibold" dir={card.ltr ? "ltr" : undefined}>{card.value}</span>
                </span>
              </>
            );
            const cls = "flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-lg hover:shadow-brand-500/5";
            return card.href ? (
              <a key={card.label} href={card.href} className={cls} {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inner}</a>
            ) : (
              <div key={card.label} className={cls}>{inner}</div>
            );
          })}
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-navy-900/5 sm:p-10">
          <h2 className="mb-6 text-2xl font-bold">{t.contact.formTitle}</h2>
          <ContactForm locale={locale} t={t} options={await getBriefOptions(locale)} />
        </div>
      </section>
    </>
  );
}
