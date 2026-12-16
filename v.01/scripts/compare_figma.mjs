import { chromium } from "playwright";
import { mkdir, copyFile } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const OUT = "/cursor/stores/self/compare";
const FIGMA = "/cursor/stores/self/figma-v2";

const PAGES = [
  { name: "landing", path: "/ax-guidebook/", figma: "landing-desktop.png", figmaLight: "landing-desktop-light.png", mobile: "mobile-landing.png" },
  { name: "pattern", path: "/ax-guidebook/patterns/approval-ladder/", figma: "pattern-desktop.png", mobile: "pattern-mobile.png" },
  { name: "what-is-ax", path: "/ax-guidebook/what-is-ax/", figma: "what-is-ax-desktop.png" },
];

async function shot(page, dest) {
  await page.screenshot({ path: dest, fullPage: true });
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();

  for (const theme of ["dark", "light"]) {
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme,
      });
      await ctx.route(`${HOST}/ax-guidebook**`, (route) => {
        const u = new URL(route.request().url());
        const p = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
        route.continue({ url: `${HOST}${p}${u.search}${u.hash}` });
      });
      await ctx.addInitScript((t) => {
        try {
          localStorage.setItem("ax-guide-theme", t);
        } catch {}
      }, theme);
      const page = await ctx.newPage();
      for (const p of PAGES) {
        if (width === 390 && !p.mobile && theme === "light") continue;
        if (theme === "light" && width === 1440 && p.name !== "landing") continue;
        await page.goto(`${HOST}${p.path.replace("/ax-guidebook", "/ax-guidebook")}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(800);
        const file = `live-${p.name}-${width}-${theme}.png`;
        await shot(page, path.join(OUT, file));
      }
      await ctx.close();
    }
  }

  for (const p of PAGES) {
    for (const key of ["figma", "figmaLight", "mobile"]) {
      const f = p[key];
      if (!f) continue;
      await copyFile(path.join(FIGMA, f), path.join(OUT, `figma-${p.name}-${f}`)).catch(() => {});
    }
  }

  await browser.close();
  console.log("Comparison shots in", OUT);
}

run();