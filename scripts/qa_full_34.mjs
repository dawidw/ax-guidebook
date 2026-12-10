import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const OUT = "/workspace/compare/qa";
const BASE = "/ax-guidebook";
const ARTICLE = "#pattern-4-asking-for-approval-the-approval-ladde";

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
  page.on("pageerror", (e) => console.error("pageerror", e));
  await page.goto(`${HOST}${BASE}/full/`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForSelector(ARTICLE, { timeout: 20000 });
  await page.locator(ARTICLE).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);

  const article = page.locator(ARTICLE);

  const shots = [
    { name: "full-34-head", sel: ".pattern-full-head" },
    { name: "full-34-anatomy", sel: ".full-anatomy" },
    { name: "full-34-states", sel: ".full-states-panel" },
    { name: "full-34-question", sel: ".full-question-stage" },
    { name: "full-34-do-dont", sel: ".full-contrast-panel" },
  ];

  for (const { name, sel } of shots) {
    const el = article.locator(sel).first();
    if ((await el.count()) === 0) {
      console.warn(`missing ${sel}`);
      continue;
    }
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await el.screenshot({ path: path.join(OUT, `${name}.png`) });
  }

  await article.screenshot({ path: path.join(OUT, "full-34-article.png") });
  await browser.close();
  console.log("Wrote full-34 QA shots to", OUT);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});