import { notFound } from "next/navigation";
import { NurayaExperience } from "@/components/nuraya-experience";
import { isLocale } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <NurayaExperience />;
}
