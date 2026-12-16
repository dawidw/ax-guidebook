/**
 * Fail if document scrollWidth exceeds viewport (horizontal overflow).
 * Usage: node verify_viewport_width.mjs <baseUrl> <width> [path path...]
 */
import { chromium } from "playwright";

const [base, wStr, ...paths] = process.argv.slice(2);
const width = Number(wStr) || 1440;
const baseUrl = base.replace(/\/$/, "");

const browser = await chromium.launch();
let failed = false;
for (const path of paths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const url = baseUrl + path;
  await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
  const { sw, cw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  const ok = sw <= cw;
  console.log(ok ? "ok" : "FAIL", path, `scrollWidth=${sw} clientWidth=${cw}`);
  if (!ok) failed = true;
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);