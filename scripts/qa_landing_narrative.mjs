/**
 * Full-page landing narrative screenshot + text audit.
 * Usage: serve _site, then node scripts/qa_landing_narrative.mjs http://127.0.0.1:8795/
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";

const OUT = "/cursor/stores/self/compare/qa";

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
  await page.waitForTimeout(500);

  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: 1440, height: Math.min(height, 16000) });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/landing-narrative.png`, fullPage: true });

  const audit = await page.evaluate(() => {
    const body = document.body.innerText || "";
    const todos = (body.match(/\[TODO\]/gi) || []).length;
    const oldGrid = document.querySelector(".landing-patterns-grid");
    const meetAna = document.querySelector("#meet-ana");
    const timeline = document.querySelectorAll(".landing-timeline-row").length;
    const also = document.querySelectorAll("#also-in-guide .landing-entry-card").length;
    const follow = document.querySelector('a.btn.primary[href="#meet-ana"]');
    const overlay = document.querySelector(".hero-illus-status");
    return {
      todos,
      oldPatternsGrid: !!oldGrid,
      meetAna: !!meetAna,
      timelineRows: timeline,
      alsoCards: also,
      followAnaBtn: !!follow,
      overlayGone: !overlay,
      hasFriday: !!document.querySelector("#friday-checklist"),
    };
  });

  const ok =
    audit.todos === 0 &&
    !audit.oldPatternsGrid &&
    audit.meetAna &&
    audit.timelineRows === 11 &&
    audit.alsoCards === 2 &&
    audit.followAnaBtn &&
    audit.overlayGone &&
    audit.hasFriday;

  const report = { ok, audit };
  await writeFile(`${OUT}/landing-narrative-audit.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (!ok) process.exitCode = 1;
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});