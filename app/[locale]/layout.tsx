import "../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/components/language-provider";
import { SmoothScroll } from "@/components/smooth-scroll";
import { getCopy } from "@/lib/content";
import { isLocale, locales, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) return {};
  const copy = getCopy(rawLocale);
  return {
    title: copy.meta.title,
    description: copy.meta.description,
    icons: { icon: "/nuraya-mark.svg" },
    metadataBase: new URL("https://nuraya-concept.netlify.app"),
    alternates: { canonical: `/${rawLocale}`, languages: { en: "/en", ar: "/ar" } },
    openGraph: { title: copy.meta.title, description: copy.meta.description, type: "website", locale: rawLocale === "ar" ? "ar_SA" : "en_SA" },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const copy = getCopy(locale);

  return (
    <html lang={locale} dir={copy.dir}>
      <body><LanguageProvider locale={locale}><SmoothScroll>{children}</SmoothScroll></LanguageProvider></body>
    </html>
  );
}
