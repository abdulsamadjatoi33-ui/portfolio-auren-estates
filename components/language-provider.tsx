"use client";

import { createContext, useContext, useMemo } from "react";
import { getCopy } from "@/lib/content";
import { oppositeLocale, type Locale } from "@/lib/i18n";

type LanguageValue = {
  locale: Locale;
  opposite: Locale;
  copy: ReturnType<typeof getCopy>;
  dir: "ltr" | "rtl";
};

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo(() => {
    const copy = getCopy(locale);
    return { locale, opposite: oppositeLocale(locale), copy, dir: copy.dir };
  }, [locale]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}

