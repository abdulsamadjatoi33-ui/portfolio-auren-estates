export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const localeCookie = "nuraya-locale";

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function oppositeLocale(locale: Locale): Locale {
  return locale === "en" ? "ar" : "en";
}

export function localePath(locale: Locale, hash = "") {
  return `/${locale}${hash}`;
}

