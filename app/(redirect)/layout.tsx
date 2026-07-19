import "../globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nuraya Longevity",
  description: "Choose the Arabic or English Nuraya Longevity concept experience.",
  icons: { icon: "/nuraya-mark.svg" },
  robots: { index: false, follow: true },
};

export default function RedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
