/**
 * Headless click-through + final-*.png for PR QA.
 * Serve _site from repo root: python3 -m http.server 8787
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const OUT = "/cursor/stores/self/compare/qa";
const BASE = "/ax-guidebook";

const PATTERNS = [
  "delegating-a-task",
  "plan-and-scope",
  "background-work-and-progress",
  "approval-ladder",
  "review-queue",
  "undo-and-revert-log",
  "errors-and-recovery",
  "identity-and-explainability",
  "memory-and-context",
  "many-agents",
  "design-system-for-agents",
];

const PAGES = [
  { id: "landing", path: `${BASE}/` },
  { id: "what-is-ax", path: `${BASE}/what-is-ax/` },
  { id: "principles", path: `${BASE}/principles/` },
  { id: "patterns-index", path: `${BASE}/patterns/` },
  ...PATTERNS.map((s) => ({ id: `pattern-${s}`, path: `${BASE}/patterns/${s}/` })),
  { id: "state-vocabulary", path: `${BASE}/state-vocabulary/` },
  { id: "checklist", path: `${BASE}/checklist/` },
  { id: "market", path: `${BASE}/market/` },
];

async function shot(page, name) {
  await page.screenshot({
    path: path.join(OUT, `final-${name}.png`),
    fullPage: true,
  });
}

async function run() {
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
  await ctx.route(`${HOST}/ax-guidebook**`, (route) => {
    const u = new URL(route.request().url());
    const pth = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
    route.continue({ url: `${HOST}${pth}${u.search}${u.hash}` });
  });

  const results = [];

  for (const spec of PAGES) {
    const p = await ctx.newPage();
    const issues = [];
    try {
      await p.goto(`${HOST}${spec.path}`, { waitUntil: "networkidle", timeout: 90000 });
      await p.waitForTimeout(1200);

      if (spec.id === "landing") {
        await p.waitForTimeout(3200);
        await p.locator(".landing-hero-visual").screenshot({
          path: path.join(OUT, "hero-sync.png"),
        });
      }

      if (spec.id === "what-is-ax") {
        await p.locator(".change-tabs button").nth(1).click();
        await p.waitForTimeout(400);
        await p.locator('.wia-read-tabs button[data-read-tab="copy"]').click();
        await p.waitForTimeout(300);
        await p.locator(".moment-pills button[data-i='2']").click();
        await p.waitForTimeout(500);
      }

      if (spec.id === "principles") {
        await p.locator('[data-principle-id="match-friction-to-risk"]').click();
        await p.waitForTimeout(400);
      }

      if (spec.id === "pattern-approval-ladder") {
        await p.locator("#tab-states").click();
        await p.waitForTimeout(300);
        await p.locator("#tab-anatomy").click();
        await p.waitForTimeout(300);
        await p.locator(".pattern-cover-illus, .ax-cover-host.pattern-cover-illus").first().screenshot({
          path: path.join(OUT, "final-pattern-approval-ladder-cover-anim.png"),
        });
      }

      if (spec.id === "pattern-delegating-a-task") {
        const tabs = p.locator("[data-demo-tab]");
        if ((await tabs.count()) > 1) await tabs.nth(1).click();
        await p.waitForTimeout(500);
      }

      if (spec.id === "state-vocabulary") {
        await p.locator('[data-vocab-tab="copy"]').click();
        await p.waitForTimeout(800);
      }

      if (spec.id === "checklist") {
        const block = await p.evaluate(() => {
          const d = document.getElementById("check-drawer");
          return d && !d.hidden && getComputedStyle(d).display !== "none";
        });
        if (block) issues.push("check-drawer blocks page on load");
        const yes = p.locator('[data-answer="yes"]').first();
        if (await yes.count()) {
          await yes.click();
          await p.waitForTimeout(200);
        }
        const show = p.locator("[data-show]").first();
        if (await show.count()) {
          await show.click();
          await p.waitForTimeout(1200);
          await p.locator(".check-drawer-close").click();
          await p.waitForTimeout(300);
        }
        const still = await p.evaluate(() => {
          const d = document.getElementById("check-drawer");
          return d && !d.hidden;
        });
        if (still) issues.push("check-drawer did not close");
      }

      if (spec.id === "market") {
        const matrix = await p.locator("#market-matrix").innerHTML();
        if (!matrix?.trim()) issues.push("market matrix empty");
      }

      const audit = await p.evaluate(() => {
        const problems = [];
        const text = document.body?.innerText || "";
        if (/\]\(http/.test(document.body?.innerHTML || "")) problems.push("raw markdown link");
        if (/—|–/.test(text)) problems.push("em/en dash in visible text");
        if (document.documentElement.scrollWidth > window.innerWidth + 2) {
          problems.push("horizontal overflow");
        }
        const drawer = document.getElementById("check-drawer");
        if (drawer && !drawer.hidden && getComputedStyle(drawer).display !== "none") {
          const onChecklist = location.pathname.includes("/checklist");
          if (!onChecklist) problems.push("stray open check-drawer");
        }
        const themeBtn = document.getElementById("theme-toggle");
        const visIcons =
          themeBtn?.querySelectorAll("svg:not([hidden])").length ?? 0;
        if (visIcons > 1) problems.push("theme toggle shows multiple icons");
        const panels = document.querySelectorAll(".inspector-panel-body:not([hidden])");
        if (document.querySelector(".pattern-page") && panels.length > 1) {
          problems.push("inspector multiple visible panels");
        }
        return problems;
      });
      issues.push(...audit);

      await shot(p, spec.id);
      results.push({ page: spec.id, pass: issues.length === 0, issues });
    } catch (e) {
      results.push({ page: spec.id, pass: false, issues: [String(e)] });
    }
    await p.close();
  }

  await browser.close();
  await writeFile(path.join(OUT, "final-clickthrough-results.json"), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.pass);
  console.log(JSON.stringify({ total: results.length, failed: failed.length }, null, 2));
  if (failed.length) {
    console.error(failed);
    process.exitCode = 1;
  }
}

run();