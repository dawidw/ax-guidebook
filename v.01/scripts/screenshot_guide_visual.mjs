#!/usr/bin/env node
import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { readFile } from "fs/promises";

const root = dirname(fileURLToPath(import.meta.url)) + "/..";
const out = "/opt/cursor/artifacts";
mkdirSync(out, { recursive: true });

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
await new Promise((r) => srv.listen(8770, r));
const base = "http://127.0.0.1:8770/";

const browser = await chromium.launch();

async function shot(name, theme, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
  }, theme);
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, name), fullPage: false });
  await page.close();
  console.log("wrote", name);
}

async function shotSection(name, hash, theme, viewport, selector) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.goto(`${base}${hash}`, { waitUntil: "networkidle" });
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
  }, theme);
  await page.waitForTimeout(500);
  const el = page.locator(selector);
  await el.waitFor({ state: "visible" });
  await el.screenshot({ path: join(out, name) });
  await page.close();
  console.log("wrote", name);
}

await shot("guide-hero-dark-1440.png", "dark", { width: 1440, height: 900 });
await shot("guide-hero-light-1440.png", "light", { width: 1440, height: 900 });
await shotSection(
  "guide-pattern-34-dark-1440.png",
  "#pattern-4-asking-for-approval-the-approval-ladde",
  "dark",
  { width: 1440, height: 900 },
  "#pattern-4-asking-for-approval-the-approval-ladde"
);
await shotSection(
  "guide-pattern-34-light-1440.png",
  "#pattern-4-asking-for-approval-the-approval-ladde",
  "light",
  { width: 1440, height: 900 },
  "#pattern-4-asking-for-approval-the-approval-ladde"
);
for (const [theme, suffix] of [
  ["dark", "dark"],
  ["light", "light"],
]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`${base}#pattern-1-delegating-a-task`, { waitUntil: "networkidle" });
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
  }, theme);
  await page
    .locator("#pattern-1-delegating-a-task")
    .getByRole("heading", { name: "Example copy", exact: true })
    .first()
    .scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(out, `guide-do-dont-${suffix}-1440.png`) });
  await page.close();
  console.log("wrote", `guide-do-dont-${suffix}-1440.png`);
}
// 390: hero
await shot("guide-hero-dark-390.png", "dark", { width: 390, height: 844 });

await browser.close();
srv.close();