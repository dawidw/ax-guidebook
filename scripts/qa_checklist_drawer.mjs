import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const BASE = "/ax-guidebook";
const OUT = "/workspace/compare/qa";

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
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
  await page.goto(`${HOST}${BASE}/checklist/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.locator('[data-show="1"]').click();
  await page.waitForSelector(".check-drawer-inner .check-drawer-cover svg", { timeout: 60000 });
  await page.waitForTimeout(600);
  const drawer = page.locator(".check-drawer-inner");
  await drawer.screenshot({ path: path.join(OUT, "checklist-drawer.png") });

  await browser.close();
  console.log("Wrote", path.join(OUT, "checklist-drawer.png"));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});