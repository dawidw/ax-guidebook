/**
 * Capture 6 frames across one hero state loop (midpoint of each phase).
 * Usage: python3 -m http.server 8787 & node scripts/qa_hero_frames.mjs [baseUrl]
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const OUT = "/cursor/stores/self/compare/qa";
const LIVE = "https://dawidw.github.io/ax-guidebook/";
const HOST = process.argv[2] || LIVE;

/** Midpoint offsets (ms) after loop start — must match HERO_SCENE_STATES dwell in hero-workbench.js */
const FRAME_AT_MS = [
  { name: "queued", at: 1300 },
  { name: "planning", at: 3900 },
  { name: "working", at: 6500 },
  { name: "needs-input", at: 9100 },
  { name: "ready-for-review", at: 11700 },
  { name: "completed", at: 14300 },
];

async function cardOffset(page) {
  return page.evaluate(() => {
    const card = document.querySelector(".hero-active-card");
    if (!card) return null;
    const t = card.getAttribute("transform") || "";
    const m = /translate\(\s*([-\d.]+)[^,]*,\s*([-\d.]+)/.exec(t);
    if (m) return { x: parseFloat(m[1]), y: parseFloat(m[2]) };
    const cs = getComputedStyle(card);
    const tr = cs.transform;
    if (tr && tr !== "none") {
      const parts = new DOMMatrix(tr);
      return { x: parts.m41, y: parts.m42 };
    }
    return { x: 0, y: 0 };
  });
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("ax-guide-theme", "dark");
    } catch {}
  });

  const origin = new URL(HOST).origin;
  if (/localhost|127\.0\.0\.1/.test(origin)) {
    await ctx.route(`${origin}/ax-guidebook**`, (route) => {
      const u = new URL(route.request().url());
      const pth = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
      route.continue({ url: `${origin}${pth}${u.search}${u.hash}` });
    });
  }

  const page = await ctx.newPage();
  const landing = /localhost|127\.0\.0\.1/.test(origin) ? `${origin}/` : HOST;
  await page.goto(landing, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".hero-workbench-svg", { timeout: 60000 });
  await page.waitForTimeout(400);

  const positions = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 16000) {
    const elapsed = Date.now() - t0;
    for (const frame of FRAME_AT_MS) {
      if (frame.captured) continue;
      if (elapsed >= frame.at) {
        frame.captured = true;
        const pos = await cardOffset(page);
        positions.push({ phase: frame.name, at: frame.at, card: pos });
        const n = String(FRAME_AT_MS.indexOf(frame) + 1).padStart(2, "0");
        await page.locator(".landing-hero-visual").screenshot({
          path: path.join(OUT, `hero-frames-${n}-${frame.name}.png`),
        });
      }
    }
    if (FRAME_AT_MS.every((f) => f.captured)) break;
    await page.waitForTimeout(80);
  }

  await browser.close();
  await writeFile(path.join(OUT, "hero-frames-positions.json"), JSON.stringify(positions, null, 2));
  const xs = positions.map((p) => p.card?.x).filter((x) => x != null);
  const moved = xs.length >= 2 && Math.max(...xs) - Math.min(...xs) > 8;
  console.log(JSON.stringify({ frames: positions.length, cardMoved: moved, positions }, null, 2));
  if (!moved) process.exitCode = 1;
}

run();