"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { localeCookie, type Locale } from "@/lib/i18n";

function preferredLocale(): Locale {
  const saved = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${localeCookie}=`))
    ?.split("=")[1];

  if (saved === "ar" || saved === "en") return saved;
  return navigator.languages.some((language) => language.toLowerCase().startsWith("ar")) ? "ar" : "en";
}

export default function LocaleRedirect() {
  useEffect(() => {
    const locale = preferredLocale();
    document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
    window.location.replace(`/${locale}${window.location.search}${window.location.hash}`);
  }, []);

  return (
    <main className="bio-loader locale-redirect" aria-label="Choosing language">
      <div className="bio-loader-core">
        <span className="bio-loader-ring" />
        <span className="bio-loader-ring bio-loader-ring-b" />
        <Image src="/nuraya-mark.svg" width={60} height={60} alt="Nuraya Longevity" priority />
      </div>
      <p>Preparing your Nuraya experience</p>
      <noscript>
        <nav className="locale-redirect-links">
          <Link href="/en">Continue in English</Link>
          <Link href="/ar">المتابعة بالعربية</Link>
        </nav>
      </noscript>
    </main>
  );
}
