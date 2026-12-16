/**
 * Screenshot a single element after loading images on the page.
 * Usage: node capture_element.mjs <url> <selector> <out.png> <width> <height>
 */
import { chromium } from "playwright";

const [url, selector, outPath, w, h] = process.argv.slice(2);
const width = Number(w) || 1440;
const height = Number(h) || 900;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
await page.waitForTimeout(350);
const loc = page.locator(selector).first();
await loc.waitFor({ state: "visible", timeout: 15_000 });
await loc.scrollIntoViewIfNeeded();
await page.waitForTimeout(200);
const img = loc.locator("img.ax-illus-img");
if (await img.count()) {
  await img.evaluate(async (node) => {
    if (node.decode) {
      try {
        await node.decode();
      } catch {
        /* ignore */
      }
    }
  });
}
await loc.screenshot({ path: outPath });
await browser.close();