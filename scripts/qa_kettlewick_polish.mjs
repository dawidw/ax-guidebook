import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const BASE = "/ax-guidebook";
const OUT = "/workspace/compare/qa";
const W = 1280;

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: W, height: 900 },
    colorScheme: "dark",
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("ax-guide-theme", "dark");
    } catch {}
  });
  await ctx.route(`${HOST}${BASE}**`, (route) => {
    const u = new URL(route.request().url());
    const pth = u.pathname.replace(new RegExp(`^${BASE}`), "") || "/";
    route.continue({ url: `${HOST}${pth}${u.search}${u.hash}` });
  });

  const page = await ctx.newPage();

  await page.goto(`${HOST}${BASE}/patterns/approval-ladder/`, {
    waitUntil: "networkidle",
    timeout: 120000,
  });
  await page.waitForSelector(".pattern-page .kw-window", { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.locator(".stage-stage-shell").first().screenshot({
    path: path.join(OUT, "kettlewick-polish-34.png"),
  });

  await page.goto(`${HOST}${BASE}/what-is-ax/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".two-flows-grid", { timeout: 60000 });
  await page.locator(".two-flows-grid").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator(".two-flows-grid").screenshot({
    path: path.join(OUT, "kettlewick-polish-twoflows.png"),
  });

  await page.goto(`${HOST}${BASE}/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".landing-hero-visual", { timeout: 60000 });
  await page.locator(".landing-hero-visual").screenshot({
    path: path.join(OUT, "kettlewick-polish-hero.png"),
  });

  await browser.close();
  console.log("Wrote kettlewick-polish-*.png to", OUT);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});