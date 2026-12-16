/**
 * Screenshot pages with scroll + wait for images (lazy / below fold).
 * Usage: node capture_playwright.mjs <url> <out.png> <width> <height> [full|scroll:<selector>]
 */
import { chromium } from "playwright";

const [url, outPath, w, h, mode] = process.argv.slice(2);
const fullPage = mode === "full";
const scrollTarget = mode?.startsWith("scroll:") ? mode.slice(7) : null;

const width = Number(w) || 1440;
const height = Number(h) || 900;

async function waitImages(page) {
  await page.evaluate(async () => {
    const scrollStep = () => window.innerHeight * 0.85;
    let y = 0;
    const max = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    while (y < max) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
      y += scrollStep();
    }
    window.scrollTo(0, 0);
    const imgs = [...document.images];
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.addEventListener("load", res, { once: true });
              img.addEventListener("error", res, { once: true });
            })
      )
    );
    await new Promise((r) => setTimeout(r, 200));
    const mosaicImgs = document.querySelectorAll(
      ".pattern-mosaic-tile:not(.pattern-mosaic-cap) img.ax-illus-img"
    );
    for (const img of mosaicImgs) {
      img.scrollIntoView({ block: "center", inline: "nearest" });
      await new Promise((r) => setTimeout(r, 60));
      if (img.decode) {
        try {
          await img.decode();
        } catch {
          /* ignore */
        }
      }
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 120));
  });
}

async function prepFullPageShot(page, fullPage) {
  if (!fullPage) return;
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.documentElement.classList.add("ax-shot-fullpage");
    const header = document.querySelector(".ax-header.site-nav");
    if (header) header.style.position = "relative";
  });
  await page.waitForTimeout(150);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
await waitImages(page);
await prepFullPageShot(page, fullPage);
if (scrollTarget) {
  if (scrollTarget.endsWith("-under-rail")) {
    const anchor = scrollTarget.replace(/^scroll:/, "").replace(/-under-rail$/, "");
    const demoId = anchor.startsWith("demo-") ? anchor.slice(5) : anchor;
    await page
      .locator(`#${anchor}, #demo-${demoId}, [data-ax-demo="${demoId}"]`)
      .first()
      .scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const header = document.querySelector(".ax-header.site-nav");
      const rail = document.querySelector(".workflow-rail");
      const offset = (header?.offsetHeight || 0) + (rail?.offsetHeight || 0) - 6;
      window.scrollBy(0, -offset);
    });
  } else {
    const locator = scrollTarget.startsWith("#")
      ? page.locator(scrollTarget)
      : page.locator(`#${scrollTarget}, [data-ax-demo="${scrollTarget}"], .${scrollTarget}`).first();
    await locator.scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(250);
}
await page.screenshot({ path: outPath, fullPage });
await browser.close();