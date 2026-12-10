import { chromium } from "playwright";
import { mkdir, readFileSync, writeFileSync } from "fs";
import path from "path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const HOST = "http://127.0.0.1:8787";
const BASE = "/ax-guidebook";
const SPEC_PNG = "/cursor/stores/self/figma-spec/png";
const OUT = "/cursor/stores/self/compare/spec";

const CASES = [
  {
    id: "landing-dark",
    path: `${BASE}/`,
    width: 1440,
    theme: "dark",
    ref: "frame-landing-dark@2x.png",
    refWidth: 1440,
  },
  {
    id: "landing-light",
    path: `${BASE}/`,
    width: 1440,
    theme: "light",
    ref: "frame-landing-light@2x.png",
    refWidth: 1440,
  },
  {
    id: "pattern-34-desktop",
    path: `${BASE}/patterns/approval-ladder/`,
    width: 1440,
    theme: "dark",
    ref: "frame-pattern-34-desktop@2x.png",
    refWidth: 1440,
  },
  {
    id: "what-is-ax",
    path: `${BASE}/what-is-ax/`,
    width: 1440,
    theme: "dark",
    ref: "frame-what-is-ax@2x.png",
    refWidth: 1440,
  },
  {
    id: "landing-mobile",
    path: `${BASE}/`,
    width: 390,
    theme: "dark",
    ref: "frame-landing-mobile@2x.png",
    refWidth: 390,
  },
  {
    id: "pattern-34-mobile",
    path: `${BASE}/patterns/approval-ladder/`,
    width: 390,
    theme: "dark",
    ref: "frame-pattern-34-mobile@2x.png",
    refWidth: 390,
  },
];

function loadPng(file) {
  return PNG.sync.read(readFileSync(file));
}

function resizeNearest(src, targetW, targetH) {
  const out = new PNG({ width: targetW, height: targetH });
  const xRatio = src.width / targetW;
  const yRatio = src.height / targetH;
  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < targetW; x++) {
      const sx = Math.min(src.width - 1, Math.floor(x * xRatio));
      const sy = Math.min(src.height - 1, Math.floor(y * yRatio));
      const si = (sy * src.width + sx) << 2;
      const di = (y * targetW + x) << 2;
      out.data[di] = src.data[si];
      out.data[di + 1] = src.data[si + 1];
      out.data[di + 2] = src.data[si + 2];
      out.data[di + 3] = src.data[si + 3];
    }
  }
  return out;
}

function compositeSideBySide(a, b) {
  const w = a.width + b.width;
  const h = Math.max(a.height, b.height);
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      const si = (y * a.width + x) << 2;
      const di = (y * w + x) << 2;
      out.data[di] = a.data[si];
      out.data[di + 1] = a.data[si + 1];
      out.data[di + 2] = a.data[si + 2];
      out.data[di + 3] = a.data[si + 3];
    }
  }
  for (let y = 0; y < b.height; y++) {
    for (let x = 0; x < b.width; x++) {
      const si = (y * b.width + x) << 2;
      const di = (y * w + a.width + x) << 2;
      out.data[di] = b.data[si];
      out.data[di + 1] = b.data[si + 1];
      out.data[di + 2] = b.data[si + 2];
      out.data[di + 3] = b.data[si + 3];
    }
  }
  return out;
}

async function run() {
  mkdir(OUT, { recursive: true }, () => {});
  const browser = await chromium.launch();
  const results = [];

  for (const c of CASES) {
    const ctx = await browser.newContext({
      viewport: { width: c.width, height: c.width === 390 ? 2400 : 3600 },
      deviceScaleFactor: 1,
      colorScheme: c.theme,
    });
    await ctx.addInitScript((t) => {
      try {
        localStorage.setItem("ax-guide-theme", t);
      } catch {}
    }, c.theme);
    await ctx.route(`${HOST}/ax-guidebook**`, (route) => {
      const u = new URL(route.request().url());
      const pth = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
      route.continue({ url: `${HOST}${pth}${u.search}${u.hash}` });
    });
    const page = await ctx.newPage();
    await page.goto(`${HOST}${c.path}`, { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForTimeout(800);
    const shotBuf = await page.screenshot({ fullPage: true, type: "png" });
    await page.close();
    await ctx.close();

    const shot = PNG.sync.read(shotBuf);
    const refPath = path.join(SPEC_PNG, c.ref);
    let ref = loadPng(refPath);
    if (ref.width !== c.refWidth) {
      ref = resizeNearest(ref, c.refWidth, Math.round((ref.height * c.refWidth) / ref.width));
    }
    const cmpH = Math.min(shot.height, ref.height);
    const cmpW = Math.min(shot.width, ref.width);
    const shotCrop = new PNG({ width: cmpW, height: cmpH });
    const refCrop = new PNG({ width: cmpW, height: cmpH });
    PNG.bitblt(shot, shotCrop, 0, 0, cmpW, cmpH, 0, 0);
    PNG.bitblt(ref, refCrop, 0, 0, cmpW, cmpH, 0, 0);

    const diff = new PNG({ width: cmpW, height: cmpH });
    const mismatched = pixelmatch(shotCrop.data, refCrop.data, diff.data, cmpW, cmpH, {
      threshold: 0.12,
      includeAA: false,
    });
    const total = cmpW * cmpH;
    const pct = ((mismatched / total) * 100).toFixed(2);

    writeFileSync(path.join(OUT, `${c.id}-site.png`), PNG.sync.write(shotCrop));
    writeFileSync(path.join(OUT, `${c.id}-figma.png`), PNG.sync.write(refCrop));
    writeFileSync(path.join(OUT, `${c.id}-diff.png`), PNG.sync.write(diff));
    writeFileSync(
      path.join(OUT, `${c.id}-sidebyside.png`),
      PNG.sync.write(compositeSideBySide(refCrop, shotCrop))
    );

    results.push({
      id: c.id,
      width: c.width,
      compareW: cmpW,
      compareH: cmpH,
      mismatchedPixels: mismatched,
      mismatchPercent: Number(pct),
    });
  }

  await browser.close();
  writeFileSync(path.join(OUT, "overlay-results.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}

run();