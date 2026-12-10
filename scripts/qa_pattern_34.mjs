/**
 * Pattern 3.4 inspector + stepper screenshots and sanity checks.
 * Usage: serve _site, then node scripts/qa_pattern_34.mjs http://127.0.0.1:8795/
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
  await page.goto(`${origin}/patterns/approval-ladder/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".pattern-page", { timeout: 60000 });

  await page.locator(".workflow-rail").screenshot({ path: `${OUT}/pattern-34-stepper.png` });

  await page.locator("#tab-anatomy").click();
  await page.waitForTimeout(400);
  await page.locator("#panel-anatomy").screenshot({ path: `${OUT}/pattern-34-anatomy.png` });
  await page.locator(".stage-stage-shell").first().screenshot({ path: `${OUT}/pattern-34-anatomy-stage.png` });

  await page.locator("#tab-states").click();
  await page.waitForTimeout(300);
  await page.locator("#panel-states").screenshot({ path: `${OUT}/pattern-34-states.png` });

  await page.locator("#tab-contrast").click();
  await page.waitForTimeout(300);
  await page.locator("#panel-contrast").screenshot({ path: `${OUT}/pattern-34-do-dont.png` });

  const audit = await page.evaluate(() => ({
    stateControls: document.querySelectorAll("[data-state-prev], [data-state-play], [data-state-next]").length,
    stateRows: document.querySelectorAll(".state-switcher-btn").length,
    contrastToggle: document.querySelectorAll("[data-contrast-bar]").length,
    contrastShowAll: document.querySelectorAll("#panel-contrast details").length,
    doItems: document.querySelectorAll(".inspector-contrast-list.is-do li").length,
    dontItems: document.querySelectorAll(".inspector-contrast-list.is-dont li").length,
    pins: document.querySelectorAll(".stage-pin").length,
    stepName: document.querySelector(".workflow-step-name")?.textContent?.trim() || "",
  }));

  const longTasks = await page.evaluate(async () => {
    const durations = [];
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) durations.push(e.duration);
    });
    obs.observe({ type: "longtask", buffered: true });
    const end = Date.now() + 30000;
    while (Date.now() < end) {
      document.querySelector("#tab-anatomy")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      document.querySelector("#tab-states")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      document.querySelector("#tab-contrast")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      document.querySelectorAll(".inspector-item").forEach((b, i) => {
        if (i % 2 === 0) b.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
      });
      await new Promise((r) => setTimeout(r, 300));
    }
    obs.disconnect();
    return durations.filter((d) => d > 200);
  });

  const ok =
    audit.stateControls === 0 &&
    audit.stateRows >= 2 &&
    audit.contrastToggle === 0 &&
    audit.contrastShowAll === 0 &&
    audit.doItems >= 3 &&
    audit.dontItems >= 3 &&
    audit.pins >= 4 &&
    audit.stepName.length > 2 &&
    longTasks.length === 0;

  const report = { ok, audit, longTasksOver200ms: longTasks };
  await writeFile(`${OUT}/pattern-34-audit.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (!ok) process.exitCode = 1;
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});