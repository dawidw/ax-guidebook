/**
 * Capture landing status pill at two hero phases + layout audit.
 * Usage: serve _site, then node scripts/qa_hero_pill.mjs http://127.0.0.1:8795/
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";

const OUT = "/cursor/stores/self/compare/qa";

async function pillMetrics(page) {
  return page.evaluate(() => {
    const pill = document.querySelector(".hero-status-pill");
    const overlay = document.querySelector(".hero-illus-status");
    if (!pill) return null;
    const r = pill.getBoundingClientRect();
    const dot = pill.querySelector(".status-dot")?.getBoundingClientRect();
    const visible = pill.querySelector(".hero-pill-label.is-visible");
    const tail = pill.querySelector("[data-pill-tail]");
    const pr = visible?.getBoundingClientRect();
    const tr = tail?.getBoundingClientRect();
    const text = pill.textContent?.replace(/\s+/g, " ").trim() || "";
    return {
      height: r.height,
      width: r.width,
      singleLine: r.height <= 48,
      dotBaselineDelta: dot && pr ? Math.abs(dot.top + dot.height / 2 - (pr.top + pr.height / 2)) : null,
      labelTailGap: pr && tr ? tr.left - pr.right : null,
      text,
      overlayGone: !overlay,
    };
  });
}

async function run() {
  const origin = new URL(process.argv[2] || "http://127.0.0.1:8795/").origin;
  await mkdir(OUT, { recursive: true });

  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("ax-guide-theme", "dark");
    } catch {}
  });
  await ctx.route(`${origin}/ax-guidebook**`, (route) => {
    const u = new URL(route.request().url());
    const pth = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
    route.continue({ url: `${origin}${pth}${u.search}` });
  });

  const page = await ctx.newPage();
  await page.goto(`${origin}/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".hero-workbench-svg", { timeout: 60000 });

  await page.waitForTimeout(1400);
  const queued = await pillMetrics(page);
  await page.locator(".hero-status-pill").screenshot({ path: `${OUT}/hero-pill-queued.png` });

  await page.waitForTimeout(2600);
  const planning = await pillMetrics(page);
  await page.locator(".hero-status-pill").screenshot({ path: `${OUT}/hero-pill-planning.png` });
  await page.locator(".hero-status-pill").screenshot({ path: `${OUT}/hero-pill.png` });

  const ok =
    queued?.overlayGone &&
    planning?.overlayGone &&
    queued?.singleLine &&
    planning?.singleLine &&
    (queued?.dotBaselineDelta ?? 99) < 4 &&
    (planning?.dotBaselineDelta ?? 99) < 4 &&
    (queued?.labelTailGap ?? 99) < 24 &&
    (planning?.labelTailGap ?? 99) < 24;

  const report = { ok, queued, planning };
  await writeFile(`${OUT}/hero-pill-audit.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (!ok) process.exitCode = 1;
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});