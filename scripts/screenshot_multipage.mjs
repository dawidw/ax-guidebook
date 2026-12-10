import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const BASE = "http://127.0.0.1:8787/ax-guidebook";
const OUT = "/opt/cursor/artifacts";
const PAGES = [
  { name: "landing", path: "/" },
  { name: "approval-ladder", path: "/patterns/approval-ladder/" },
  { name: "what-is-ax", path: "/what-is-ax/" },
  { name: "checklist", path: "/checklist/" },
];

async function shot(page, file) {
  await page.screenshot({ path: path.join(OUT, file), fullPage: true });
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const theme of ["dark", "light"]) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme,
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      for (const p of PAGES) {
        await page.goto(`${BASE}${p.path}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(800);
        await shot(page, `multipage-${p.name}-${width}-${theme}.png`);
        if (errors.length) {
          console.error("Console errors on", p.path, errors);
          process.exitCode = 1;
        }
      }
      await context.close();
    }
  }
  await browser.close();
  console.log("Screenshots saved to", OUT);
}

run();