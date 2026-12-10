/**
 * Headless check: checklist page loads without blocking overlay; nav is clickable.
 * Usage: node scripts/verify_checklist_nav.js [file_url]
 */
import puppeteer from "puppeteer-core";
import { pathToFileURL } from "url";
import path from "path";

const checklistHtml = path.resolve("_site/checklist/index.html");
const fileUrl = process.argv[2] || pathToFileURL(checklistHtml).href;

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);

await page.goto(fileUrl, { waitUntil: "networkidle0", timeout: 60000 });

const drawerHidden = await page.evaluate(() => {
  const d = document.getElementById("check-drawer");
  if (!d) return { missing: true };
  const style = getComputedStyle(d);
  return {
    hiddenAttr: d.hidden,
    display: style.display,
    pointerEvents: style.pointerEvents,
    opacity: style.opacity,
  };
});

const navHref = await page.evaluate(() => {
  const link = document.querySelector(".site-nav-links a[href*='patterns']");
  if (!link) return null;
  const rect = link.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const top = document.elementFromPoint(cx, cy);
  return {
    href: link.getAttribute("href"),
    clickable: top === link || link.contains(top),
    topTag: top?.tagName,
    topId: top?.id,
    topClass: top?.className,
  };
});

console.log(JSON.stringify({ drawerHidden, navHref }, null, 2));

const ok =
  drawerHidden.hiddenAttr === true &&
  drawerHidden.display === "none" &&
  navHref?.clickable === true;

await browser.close();
process.exit(ok ? 0 : 1);