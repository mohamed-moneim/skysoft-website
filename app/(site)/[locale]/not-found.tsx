"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary } from "@/lib/i18n";

export default function NotFound() {
  const locale = usePathname()?.startsWith("/ar") ? "ar" : "en";
  const t = getDictionary(locale);
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-32 text-center">
      <p className="text-gradient text-8xl font-bold">404</p>
      <h1 className="mt-4 text-3xl font-bold">{t.notFound.title}</h1>
      <p className="mt-3 text-muted">{t.notFound.text}</p>
      <Link href={`/${locale}`} className="mt-8 rounded-full bg-navy-900 px-6 py-3 font-semibold text-white hover:bg-brand-600">{t.notFound.back}</Link>
    </section>
  );
}
