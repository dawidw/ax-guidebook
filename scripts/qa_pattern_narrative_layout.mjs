/**
 * Layout QA for all 11 pattern narrative pages (bounding boxes, no screenshots).
 * Usage: python3 -m http.server 8787 --directory _site &
 *        node scripts/qa_pattern_narrative_layout.mjs http://127.0.0.1:8787/
 */
import { chromium } from "playwright";

const SLUGS = [
  "delegating-a-task",
  "plan-and-scope",
  "background-work-and-progress",
  "approval-ladder",
  "review-queue",
  "undo-and-revert-log",
  "errors-and-recovery",
  "identity-and-explainability",
  "memory-and-context",
  "many-agents",
  "design-system-for-agents",
];

function rectsOverlap(a, b, margin = 4) {
  return !(
    a.right < b.left + margin ||
    a.left > b.right - margin ||
    a.bottom < b.top + margin ||
    a.top > b.bottom - margin
  );
}

async function auditPage(page) {
  return page.evaluate(() => {
    const errors = [];
    const minCopyWidth = 400;

    const hosts = [...document.querySelectorAll("[data-narrative-demo]")];
    const byId = {};
    hosts.forEach((h) => {
      const id = h.dataset.narrativeDemo;
      byId[id] = (byId[id] || 0) + 1;
    });
    Object.entries(byId).forEach(([id, n]) => {
      if (n > 1) errors.push(`duplicate demo mount: ${id} (${n}x)`);
    });

    const copyEl =
      document.querySelector(".pattern-narrative-demo-split--sticky-hosted .editorial-split-copy") ||
      document.querySelector(".pattern-narrative-main .editorial-prose-main");
    if (copyEl) {
      const w = copyEl.getBoundingClientRect().width;
      if (w > 0 && w < minCopyWidth) {
        errors.push(`main copy column too narrow: ${Math.round(w)}px`);
      }
    }

    const sticky = document.querySelector(".pattern-narrative-demo--sticky");
    if (sticky) {
      const col = sticky.closest(".pattern-narrative-sticky");
      const colRect = col?.getBoundingClientRect();
      const stageWrap = sticky.querySelector(".kw-stage-wrap.is-stage-scaled");
      const stageRect = stageWrap?.getBoundingClientRect();
      if (colRect && stageRect && stageRect.right > colRect.right + 2) {
        errors.push(
          `sticky demo overflows column by ${Math.round(stageRect.right - colRect.right)}px`
        );
      }
      if (stageWrap && stageWrap.scrollWidth > stageWrap.clientWidth + 2) {
        errors.push("sticky demo stage has horizontal clip/scroll");
      }
    }

    document.querySelectorAll(".pattern-narrative-demo-split--sticky-hosted").forEach((split) => {
      const copy = split.querySelector(".editorial-split-copy");
      const stray = split.querySelector("[data-narrative-demo]");
      if (stray) errors.push("sticky-hosted split still contains inline demo mount");
      if (copy) {
        const w = copy.getBoundingClientRect().width;
        if (w > 0 && w < minCopyWidth) {
          errors.push(`sticky-hosted intro copy too narrow: ${Math.round(w)}px`);
        }
      }
    });

    const docW = document.documentElement.clientWidth;
    const overflow = document.documentElement.scrollWidth - docW;
    if (overflow > 8) {
      errors.push(`page horizontal overflow: ${overflow}px`);
    }

    return errors;
  });
}

async function run() {
  const base = new URL(process.argv[2] || "http://127.0.0.1:8787/");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    colorScheme: "dark",
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("ax-guide-theme", "dark");
    } catch {}
  });

  const failures = [];
  for (const slug of SLUGS) {
    const page = await ctx.newPage();
    const url = new URL(`patterns/${slug}/`, base).href;
    await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForSelector(".pattern-narrative-page", { timeout: 60000 });
    await page.waitForTimeout(800);
    const errs = await auditPage(page);
    if (errs.length) failures.push({ slug, errs });
    await page.close();
  }

  await browser.close();

  if (failures.length) {
    console.error("Pattern narrative layout QA failed:");
    for (const f of failures) {
      console.error(`  ${f.slug}:`);
      f.errs.forEach((e) => console.error(`    - ${e}`));
    }
    process.exit(1);
  }
  console.log(`OK: ${SLUGS.length} pattern narrative pages`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});