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

  await page.goto(`${HOST}${BASE}/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector("#what-changes .four-changes-merged", { timeout: 60000 });
  const fc = page.locator("#what-changes");
  await fc.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await fc.screenshot({ path: path.join(OUT, "four-changes-merged.png") });

  await browser.close();
  console.log("Wrote kettlewick-polish-34.png and four-changes-merged.png");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});