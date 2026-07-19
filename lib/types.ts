import type { Locale } from "@/lib/i18n";

export type ScenePhase = "materialize" | "cardiovascular" | "neural" | "diagnostic" | "dissolve";

export type Program = {
  number: string;
  title: string;
  text: string;
  meta: string;
};

export type Specialist = {
  name: string;
  role: string;
  focus: string;
  image: string;
};

export type FAQ = { question: string; answer: string };

export type SiteCopy = {
  locale: Locale;
  dir: "ltr" | "rtl";
  meta: { title: string; description: string };
  nav: { philosophy: string; programs: string; diagnostics: string; specialists: string; signIn: string; book: string; menu: string; close: string; switch: string };
  hero: {
    eyebrow: string;
    phases: readonly { phase: ScenePhase; kicker: string; title: string; accent: string; body: string }[];
    scroll: string;
  };
  philosophy: { kicker: string; title: string; body: string; facts: readonly { value: string; label: string }[] };
  programs: { kicker: string; title: string; intro: string; items: readonly Program[] };
  diagnostics: { kicker: string; title: string; body: string; scans: readonly { label: string; value: string; detail: string }[] };
  journey: { kicker: string; title: string; steps: readonly { number: string; title: string; text: string }[] };
  specialists: { kicker: string; title: string; intro: string; people: readonly Specialist[] };
  facility: { kicker: string; title: string; body: string; details: readonly string[] };
  faq: { kicker: string; title: string; items: readonly FAQ[] };
  final: { kicker: string; title: string; body: string; book: string; signIn: string };
  footer: { concept: string; location: string; email: string; disclaimer: string; rights: string };
  appointment: {
    title: string; subtitle: string; steps: readonly string[]; program: string; specialist: string; time: string; details: string;
    name: string; email: string; phone: string; next: string; back: string; finish: string; completeTitle: string; completeBody: string; close: string;
  };
  portal: { title: string; subtitle: string; email: string; password: string; action: string; note: string; close: string };
};
