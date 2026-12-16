import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const BASE = `${HOST}/ax-guidebook`;
const OUT = "/opt/cursor/artifacts";
const PAGES = [
  { name: "landing", path: "/" },
  { name: "pattern-approval", path: "/patterns/approval-ladder/" },
  { name: "pattern-plan", path: "/patterns/plan-and-scope/" },
  { name: "what-is-ax", path: "/what-is-ax/" },
  { name: "principles", path: "/principles/" },
  { name: "state-vocabulary", path: "/state-vocabulary/" },
  { name: "checklist", path: "/checklist/" },
  { name: "market", path: "/market/" },
];

async function shot(page, file) {
  await page.screenshot({ path: path.join(OUT, file), fullPage: true });
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const allErrors = [];

  for (const theme of ["dark", "light"]) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme,
      });
      await context.route(`${HOST}/ax-guidebook**`, (route) => {
        const u = new URL(route.request().url());
        const path = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
        route.continue({ url: `${HOST}${path}${u.search}${u.hash}` });
      });
      await context.addInitScript((t) => {
        try {
          localStorage.setItem("ax-guide-theme", t);
        } catch {}
      }, theme);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      for (const p of PAGES) {
        await page.goto(`${BASE}${p.path}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(900);
        await shot(page, `multipage-${p.name}-${width}-${theme}.png`);
      }
      if (errors.length) allErrors.push({ theme, width, errors });
      await context.close();
    }
  }

  const redirectCtx = await browser.newContext();
  await redirectCtx.route(`${HOST}/ax-guidebook**`, (route) => {
    const u = new URL(route.request().url());
    const path = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
    route.continue({ url: `${HOST}${path}${u.search}${u.hash}` });
  });
  const redirect = await redirectCtx.newPage();
  redirect.on("pageerror", (e) => allErrors.push({ redirect: String(e) }));
  await redirect.goto(`${BASE}/#demo-d4`, { waitUntil: "networkidle" });
  const url = redirect.url();
  if (!url.includes("/patterns/approval-ladder/")) {
    allErrors.push({ redirect: `expected approval-ladder, got ${url}` });
  }

  await redirect.goto(`${BASE}/patterns/approval-ladder/`, { waitUntil: "networkidle" });
  await redirect.click('[role="tab"][id="tab-anatomy"]');
  await redirect.waitForTimeout(400);
  const pins = await redirect.locator(".stage-pin").count();
  if (pins < 1) allErrors.push({ inspector: "no anatomy pins on approval ladder" });

  await redirectCtx.close();
  await browser.close();

  if (allErrors.length) {
    console.error(JSON.stringify(allErrors, null, 2));
    process.exitCode = 1;
  }
  console.log("Screenshots saved to", OUT);
}

run();