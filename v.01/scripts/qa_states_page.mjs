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
  await page.goto(`${HOST}${BASE}/state-vocabulary/`, {
    waitUntil: "networkidle",
    timeout: 120000,
  });
  await page.waitForSelector(".state-vocab-table-row", { timeout: 60000 });
  await page.waitForSelector(".notify-compare", { timeout: 60000 });
  await page.waitForSelector(".surface-compare-table", { timeout: 60000 });
  await page.waitForSelector(".kw-copy-compare", { timeout: 60000 });

  const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: W, height: Math.min(docHeight + 40, 16000) });
  await page.waitForTimeout(400);
  await page.screenshot({
    path: path.join(OUT, "states-page.png"),
    fullPage: true,
  });

  await browser.close();
  console.log("Wrote", path.join(OUT, "states-page.png"));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});