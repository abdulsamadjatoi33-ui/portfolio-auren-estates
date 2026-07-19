import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const baseUrl = "http://127.0.0.1:3111";
const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const screenshots = ".screenshots/medical-overhaul";
const heroOnly = process.env.QA_HERO_ONLY === "1";
mkdirSync(screenshots, { recursive: true });

const server = spawn(process.execPath, ["scripts/serve-static.mjs"], {
  cwd: process.cwd(),
  stdio: ["ignore", "pipe", "pipe"],
});

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForServer() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/en`);
      if (response.ok) return;
    } catch {}
    await delay(250);
  }
  throw new Error("Nuraya QA server did not become ready.");
}

async function scrollHero(page, progress) {
  await page.evaluate((value) => {
    const hero = document.querySelector(".anatomy-hero");
    if (!hero) return;
    const top = hero.getBoundingClientRect().top + window.scrollY;
    const distance = Math.max(0, hero.clientHeight - window.innerHeight);
    window.scrollTo(0, top + distance * value);
  }, progress);
  await delay(1200);
}

async function auditPage(browser, { locale, width, height, captures, sections = [] }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(`${baseUrl}/${locale}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.locator(".bio-loader").waitFor({ state: "detached", timeout: 8_000 }).catch(() => undefined);
  await delay(1800);

  const audit = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    return {
      path: location.pathname,
      direction: document.documentElement.dir,
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      canvas: Boolean(canvas),
      webgl: Boolean(canvas?.getContext("webgl2") || canvas?.getContext("webgl")),
      heroHeight: document.querySelector(".anatomy-hero")?.clientHeight,
    };
  });

  for (const capture of captures) {
    await scrollHero(page, capture.progress);
    await page.screenshot({ path: `${screenshots}/${capture.name}.png`, animations: "allow", timeout: 60_000 });
  }

  for (const section of sections) {
    await page.locator(section.selector).scrollIntoViewIfNeeded();
    await delay(1400);
    await page.screenshot({ path: `${screenshots}/${section.name}.png`, animations: "allow", timeout: 60_000 });
  }

  await page.close();
  return { ...audit, errors };
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch({
    executablePath: edge,
    headless: true,
    args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  const desktop = heroOnly ? null : await auditPage(browser, {
    locale: "en",
    width: 1440,
    height: 900,
    captures: [
      { name: "en-00-materialize", progress: 0.04 },
      { name: "en-01-cardio", progress: 0.23 },
      { name: "en-02-neural", progress: 0.43 },
      { name: "en-03-metabolic", progress: 0.61 },
      { name: "en-04-exploded", progress: 0.79 },
    ],
    sections: heroOnly ? [] : [
      { name: "en-section-philosophy", selector: ".philosophy" },
      { name: "en-section-program", selector: ".program-cinema" },
      { name: "en-section-diagnostics", selector: ".diagnostics-stage" },
      { name: "en-section-specialists", selector: ".specialists" },
      { name: "en-section-facility", selector: ".facility" },
    ],
  });
  const mobile = await auditPage(browser, {
    locale: "en",
    width: 390,
    height: 844,
    captures: [
      { name: "en-mobile-cardio", progress: 0.23 },
      { name: "en-mobile-exploded", progress: 0.79 },
    ],
    sections: heroOnly ? [] : [
      { name: "en-mobile-philosophy", selector: ".clinical-baseline" },
      { name: "en-mobile-program", selector: ".program-panel-0" },
      { name: "en-mobile-diagnostics", selector: ".diagnostics-stage" },
      { name: "en-mobile-specialists", selector: ".specialists" },
      { name: "en-mobile-facility", selector: ".facility" },
    ],
  });
  const arabic = await auditPage(browser, {
    locale: "ar",
    width: 390,
    height: 844,
    captures: [{ name: "ar-mobile-neural", progress: 0.43 }],
    sections: heroOnly ? [] : [
      { name: "ar-mobile-philosophy", selector: ".clinical-baseline" },
      { name: "ar-mobile-program", selector: ".program-panel-0" },
      { name: "ar-mobile-facility", selector: ".facility" },
    ],
  });

  console.log(JSON.stringify({ desktop, mobile, arabic }, null, 2));
} finally {
  await browser?.close().catch(() => undefined);
  server.kill();
}
