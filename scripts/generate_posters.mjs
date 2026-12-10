#!/usr/bin/env node
/** Extract polished demo stage HTML for figma-export posters */
import { chromium } from "playwright";
import { writeFileSync, mkdirSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { readFile } from "fs/promises";

const root = dirname(fileURLToPath(import.meta.url)) + "/..";
const outDir = join(root, "figma-export");
const css = readFileSync(join(root, "css/kettlewick.css"), "utf8");

const demos = {
  "d1-delegate": "d1",
  "d2-plan": "d2",
  "d2b-budget": "d2b",
  "d3-background": "d3",
  "d3b-steering": "d3b",
  "d3c-outside-window": "d3c",
  "d4-approval-ladder": "d4",
  "d4b-question": "d4b",
  "d5-review-queue": "d5",
  "d6-revert-log": "d6",
  "d7-recovery": "d7",
  "d8-identity": "d8",
  "d8b-ai-marker": "d8b",
  "d9-memory": "d9",
  "d10a-handoff": "d10a",
  "d10b-conflict": "d10b",
  "d11-design-system": "d11",
  "d12-state-vocabulary": "d12",
  "d13-agent-copy": "d13",
};

const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

const server = createServer(async (req, res) => {
  let path = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const file = join(root, path);
  try {
    const buf = await readFile(file);
    const ext = path.slice(path.lastIndexOf("."));
    res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});

await new Promise((r) => server.listen(8765, r));
const base = "http://127.0.0.1:8765/";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

mkdirSync(outDir, { recursive: true });

const BASE_STYLE = `
:root { color-scheme: dark; }
body { margin: 0; padding: 24px; background: #000; font-family: "Host Grotesk", system-ui, sans-serif; }
.kw-stage { --kw-ground: #000000; --kw-surface: #16181c; --kw-hover: #202327; --kw-border: #2f3336;
  --kw-text: #e7e9ea; --kw-muted: #71767b; --kw-person: #1d9bf0; max-width: 960px; margin: 0 auto; }
`;

for (const [name, id] of Object.entries(demos)) {
  await page.goto(`${base}#demo-${id}`, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
  const html = await page.locator(`#demo-${id} .kw-stage`).first().innerHTML();
  const body = `<div class="kw-stage kw-size-wide kw-dark">${html}</div>`;
  const doc = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<link href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;600;700&display=swap" rel="stylesheet"/>
<style>${BASE_STYLE}${css}</style></head><body>${body}</body></html>`;
  writeFileSync(join(outDir, `${name}.html`), doc);
  console.log("poster", name);
}

await browser.close();
server.close();
console.log("Wrote", Object.keys(demos).length, "posters to", outDir);