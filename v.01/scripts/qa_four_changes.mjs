/**
 * Capture Four changes panel for each tab x Regular UX/AX toggle.
 * Usage: serve _site, then node scripts/qa_four_changes.mjs http://127.0.0.1:8795/
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const OUT = "/cursor/stores/self/compare/qa";

const TABS = [
  { id: "time", label: "Time stretches" },
  { id: "authorship", label: "Authorship splits" },
  { id: "supervise", label: "Control moves" },
  { id: "errors", label: "Errors become ambiguous" },
];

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
  await page.locator(".wia-four-changes, [data-change-tabs]").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const issues = [];

  for (const tab of TABS) {
    const btn = page.locator(`[data-change-tabs] button[data-id="${tab.id}"]`);
    await btn.click();
    await page.waitForTimeout(250);

    for (const mode of ["reg", "ax"]) {
      await page.locator(`[data-change-panel] button[data-flow="${mode}"]`).click();
      await page.waitForTimeout(350);

      const audit = await page.evaluate(() => {
        const markers = document.querySelector(".wia-scene-markers");
        const glued =
          markers &&
          !/\s/.test(markers.textContent || "") &&
          (markers.textContent || "").includes("you left");
        const overlap = [...document.querySelectorAll(".fc-mini-flow, .wia-scene-markers")].some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && el.scrollWidth > r.width + 2;
        });
        const toggle = document.querySelector(".v2-segmented-inset button[aria-selected='true']");
        const bar = document.querySelector(".wia-scene-timeline .tl-track");
        const barKids = bar?.children?.length || 0;
        const mini = document.querySelector(".fc-mini");
        return { glued, overlap, hasToggle: !!toggle, barKids, hasMini: !!mini };
      });
      if (audit.glued) issues.push(`${tab.id}-${mode}: glued markers`);
      if (!audit.hasMini) issues.push(`${tab.id}-${mode}: missing mini`);
      if (!audit.hasToggle) issues.push(`${tab.id}-${mode}: missing toggle selection`);

      const shot = path.join(OUT, `four-changes-${tab.id}-${mode}.png`);
      await page.locator("[data-change-panel] .wia-scene-layout").screenshot({ path: shot });
    }
  }

  await browser.close();
  await writeFile(path.join(OUT, "four-changes-audit.json"), JSON.stringify({ issues, shots: TABS.length * 2 }, null, 2));
  console.log(JSON.stringify({ issues, ok: issues.length === 0 }, null, 2));
  if (issues.length) process.exitCode = 1;
}

run();