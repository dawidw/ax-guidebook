#!/usr/bin/env node
/**
 * Screenshot each demo poster at 2x (dark). Requires: npx playwright install chromium
 */
import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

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

const lightTop = ["d4", "d12", "d5", "d6", "d10b"];

const baseUrl = process.env.DEMO_URL || (await (async () => {
  const { createServer } = await import("http");
  const { readFile } = await import("fs/promises");
  const { join, dirname } = await import("path");
  const { fileURLToPath } = await import("url");
  const root = dirname(fileURLToPath(import.meta.url)) + "/..";
  const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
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
  await new Promise((r) => srv.listen(8766, r));
  globalThis.__demoSrv = srv;
  return "http://127.0.0.1:8766/";
})());

const browser = await chromium.launch();
const paths = [];

async function shot(page, id, slug, theme, suffix = "") {
  const url = `${baseUrl}#demo-${id}`;
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
  }, theme);
  const el = page.locator(`#demo-${id} .kw-stage`);
  await el.waitFor({ state: "visible", timeout: 20000 });
  const path = join(outDir, `demo-${id}-${slug}${suffix}.png`);
  await el.screenshot({ path });
  paths.push(path);
  console.log("wrote", path);
}

for (const id of demos) {
  const base = baseUrl;
  const page1440 = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1440, height: 900 } });
  await shot(page1440, id, slugs[id], "dark");
  await page1440.close();

  const page390 = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 390, height: 844 } });
  await page390.goto(`${baseUrl}#demo-${id}`, { waitUntil: "networkidle" });
  await page390.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
  const el390 = page390.locator(`#demo-${id} .kw-stage`);
  await el390.waitFor({ state: "visible", timeout: 20000 });
  await el390.screenshot();
  console.log("checked 390", id);
  await page390.close();
}

for (const id of lightTop) {
  const pageL = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1440, height: 900 } });
  await shot(pageL, id, slugs[id], "light", "-light");
  await pageL.close();
}

// Contact sheet (dark, 1440 captures without -390 suffix)
const sheetPage = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
const cols = 4;
const cellW = 380;
let html = `<!doctype html><html><body style="margin:0;background:#111;font-family:system-ui">
<div style="display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:8px;padding:12px">`;
for (const id of demos) {
  const p = `demo-${id}-${slugs[id]}.png`;
  html += `<div><img src="file://${join(outDir, p)}" width="${cellW}" style="border:1px solid #333;border-radius:8px"/><p style="color:#aaa;font-size:11px;margin:4px 0">${id}</p></div>`;
}
html += "</div></body></html>";
await sheetPage.setContent(html, { waitUntil: "load" });
await sheetPage.screenshot({ path: join(outDir, "demos-sheet.png"), fullPage: true });
console.log("wrote contact sheet");

await browser.close();
if (globalThis.__demoSrv) globalThis.__demoSrv.close();