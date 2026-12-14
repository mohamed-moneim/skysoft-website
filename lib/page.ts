import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "./i18n";
import { getContent } from "./data";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function resolvePage(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  return { locale: l, t: getDictionary(l), c: await getContent(l) };
}
