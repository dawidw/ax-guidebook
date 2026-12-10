/**
 * Screenshot Two flows control row (moment chips + Play/Pause).
 * Usage: serve _site, then node scripts/qa_two_flows_controls.mjs http://127.0.0.1:8795/
 */
import { chromium } from "playwright";
import { mkdir } from "fs/promises";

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
  await page.goto(`${origin}/what-is-ax/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.locator(".wia-two-flows-mount, [data-two-flows]").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  const row = page.locator(".two-flows-controls").first();
  await row.screenshot({ path: `${OUT}/two-flows-controls.png` });

  const removed = await row.locator("[data-back], [data-next], [data-restart]").count();
  const media = await row.locator("[data-play-pause]").count();
  const filled = await row.locator('.moment-pills button[aria-selected="true"]').evaluate((el) => {
    const s = getComputedStyle(el);
    return s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent";
  });

  console.log(
    JSON.stringify({ ok: removed === 0 && media === 1 && filled, removed, media, filled }, null, 2)
  );
  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});