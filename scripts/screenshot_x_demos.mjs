#!/usr/bin/env node
/**
 * X post demo captures: full demo stage-wrap, 2x, no clipping.
 */
import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { readFile } from "fs/promises";

const root = dirname(fileURLToPath(import.meta.url)) + "/..";
const outDir = "/opt/cursor/artifacts";
mkdirSync(outDir, { recursive: true });

const demos = [
  "d1", "d2", "d2b", "d3", "d3b", "d3c", "d4", "d4b", "d5", "d6", "d7", "d8", "d8b", "d9", "d10a", "d10b", "d11", "d12", "d13",
];
const slugs = {
  d1: "delegate",
  d2: "plan",
  d2b: "budget",
  d3: "background",
  d3b: "steering",
  d3c: "outside-window",
  d4: "approval-ladder",
  d4b: "question",
  d5: "review-queue",
  d6: "revert-log",
  d7: "recovery",
  d8: "identity",
  d8b: "ai-marker",
  d9: "memory",
  d10a: "handoff",
  d10b: "conflict",
  d11: "design-system",
  d12: "state-vocabulary",
  d13: "agent-copy",
};

const lightIds = ["d4", "d5", "d6", "d10b", "d12"];

const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const srv = createServer(async (req, res) => {
  let p = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  try {
    const buf = await readFile(join(root, p));
    const ext = p.slice(p.lastIndexOf("."));
    res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => srv.listen(8768, r));
const baseUrl = "http://127.0.0.1:8768/";

/** @returns {{ clippedBefore: boolean, details: object }} */
async function measureClip(page, id) {
  return page.evaluate((demoId) => {
    const block = document.querySelector(`#demo-${demoId}`);
    const wrap = block?.querySelector(".kw-stage-wrap");
    const stage = block?.querySelector(".kw-stage");
    const windowEl = stage?.querySelector(".kw-window");
    const check = (el, name) => {
      if (!el) return { name, missing: true };
      return {
        name,
        scrollH: el.scrollHeight,
        clientH: el.clientHeight,
        clipped: el.scrollHeight > el.clientHeight + 1,
        overflow: getComputedStyle(el).overflow,
        maxHeight: getComputedStyle(el).maxHeight,
      };
    };
    const checks = [check(wrap, "wrap"), check(stage, "stage"), check(windowEl, "window")];
    return {
      clippedBefore: checks.some((c) => c.clipped),
      details: checks,
    };
  }, id);
}

const browser = await chromium.launch();
const clippedBeforeList = [];

async function capture(id, theme, light = false) {
  const page = await browser.newPage({
    deviceScaleFactor: 2,
    viewport: { width: 1600, height: 2400 },
  });
  await page.goto(`${baseUrl}#demo-${id}`, { waitUntil: "networkidle" });
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
  }, theme);

  const locator = page.locator(`#demo-${id} .kw-stage-wrap`);
  await locator.waitFor({ state: "visible", timeout: 25000 });
  await page.evaluate((demoId) => {
    document.querySelector(`#demo-${demoId}`)?.scrollIntoView({ block: "start" });
  }, id);
  await page.waitForTimeout(200);

  const clipInfo = await measureClip(page, id);
  if (theme === "dark" && clipInfo.clippedBefore) {
    clippedBeforeList.push({ id, details: clipInfo.details });
  }

  const suffix = light ? "-light" : "";
  const path = join(outDir, `x-demo-${id}-${slugs[id]}${suffix}.png`);
  await locator.screenshot({ path, animations: "disabled" });

  const box = await locator.boundingBox();
  console.log(
    JSON.stringify({
      file: path,
      theme,
      height: box?.height,
      clippedBefore: clipInfo.clippedBefore,
    })
  );

  await page.close();
}

for (const id of demos) {
  await capture(id, "dark");
}
for (const id of lightIds) {
  await capture(id, "light", true);
}

await browser.close();
srv.close();

console.log("\n--- clipped before CSS fix (dark pass) ---");
console.log(clippedBeforeList.length ? JSON.stringify(clippedBeforeList, null, 2) : "none detected by scrollHeight check");