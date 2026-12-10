import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const BASE = "/ax-guidebook";
const OUT = "/workspace/compare/qa";
const W = 1280;

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: W, height: 900 },
    colorScheme: "dark",
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("ax-guide-theme", "dark");
    } catch {}
  });
  await ctx.route(`${HOST}${BASE}**`, (route) => {
    const u = new URL(route.request().url());
    const pth = u.pathname.replace(new RegExp(`^${BASE}`), "") || "/";
    route.continue({ url: `${HOST}${pth}${u.search}${u.hash}` });
  });

  const page = await ctx.newPage();
  await page.goto(`${HOST}${BASE}/`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".landing-section-bridge", { timeout: 60000 });
  await page.waitForTimeout(600);

  const shots = [
    {
      name: "landing-fix-transition",
      clip: async () => {
        const bridges = page.locator(".landing-section-bridge");
        const n = await bridges.count();
        let y0 = Infinity;
        let y1 = 0;
        for (let i = 0; i < n; i++) {
          await bridges.nth(i).scrollIntoViewIfNeeded();
          await page.waitForTimeout(80);
          const box = await bridges.nth(i).boundingBox();
          if (!box) continue;
          y0 = Math.min(y0, box.y);
          y1 = Math.max(y1, box.y + box.height);
        }
        if (y0 === Infinity) throw new Error("No bridge elements found");
        const pad = 24;
        const docH = await page.evaluate(() => document.documentElement.scrollHeight);
        const height = Math.min(docH - Math.max(0, y0 - pad), y1 - y0 + pad * 2);
        return {
          x: 0,
          y: Math.max(0, y0 - pad),
          width: W,
          height: Math.max(120, height),
        };
      },
    },
    { name: "landing-fix-timeline", sel: "#ana-day" },
    { name: "landing-fix-principles", sel: "#principles-learned" },
    {
      name: "landing-fix-friday",
      clip: async () => {
        const ids = ["#friday-checklist", "#landing-closing", "#also-in-guide"];
        let y0 = Infinity;
        let y1 = 0;
        for (const id of ids) {
          await page.locator(id).scrollIntoViewIfNeeded();
          await page.waitForTimeout(80);
          const box = await page.locator(id).boundingBox();
          if (!box) continue;
          y0 = Math.min(y0, box.y);
          y1 = Math.max(y1, box.y + box.height);
        }
        const pad = 16;
        return {
          x: 0,
          y: Math.max(0, y0 - pad),
          width: W,
          height: y1 - y0 + pad * 2,
        };
      },
    },
  ];

  for (const shot of shots) {
    if (shot.clip) {
      const clip = await shot.clip();
      await page.screenshot({ path: path.join(OUT, `${shot.name}.png`), clip });
      continue;
    }
    const el = page.locator(shot.sel).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await el.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
  }

  const wia = await browser.newContext({
    viewport: { width: W, height: 900 },
    colorScheme: "dark",
  });
  const wiaPage = await wia.newPage();
  await wiaPage.addInitScript(() => {
    try {
      localStorage.setItem("ax-guide-theme", "dark");
    } catch {}
  });
  await wiaPage.route(`${HOST}${BASE}**`, (route) => {
    const u = new URL(route.request().url());
    const pth = u.pathname.replace(new RegExp(`^${BASE}`), "") || "/";
    route.continue({ url: `${HOST}${pth}${u.search}${u.hash}` });
  });
  await wiaPage.goto(`${HOST}${BASE}/what-is-ax/`, { waitUntil: "networkidle", timeout: 120000 });
  await wiaPage.waitForSelector("header.what-is-ax-header", { timeout: 60000 });
  const wiaHeader = wiaPage.locator("header.what-is-ax-header").first();
  await wiaHeader.screenshot({ path: path.join(OUT, "landing-fix-whatisax.png") });

  await wiaPage.waitForSelector("[data-ax-pane]", { timeout: 60000 });

  for (const [name, label] of [
    ["landing-fix-twoflows-brief", "Brief"],
    ["landing-fix-twoflows-plan", "Plan"],
  ]) {
    await wiaPage.locator(".moment-pills button", { hasText: label }).click();
    await wiaPage.waitForTimeout(400);
    const pane = wiaPage.locator("[data-ax-pane]").first();
    await pane.scrollIntoViewIfNeeded();
    await pane.screenshot({ path: path.join(OUT, `${name}.png`) });
  }

  await wia.close();
  await browser.close();
  console.log("Wrote landing-fix shots to", OUT);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});