/**
 * Layout QA for pattern narrative pages — real getBoundingClientRect after demos mount.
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

const WIDTHS = [1280, 1440];

function boxRight(el) {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  return r.right;
}

function boxLeft(el) {
  if (!el) return 0;
  return el.getBoundingClientRect().left;
}

function hOverlap(a, b, minPx = 8) {
  const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  return overlap > minPx;
}

function vOverlap(a, b, minPx = 8) {
  const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return overlap > minPx;
}

async function auditPage(page, slug) {
  return page.evaluate(({ slug: s }) => {
    const errors = [];
    const viewportW = document.documentElement.clientWidth;
    const main = document.querySelector(".pattern-narrative-main");
    const containerR =
      document.querySelector(".pattern-narrative-shell")?.getBoundingClientRect().right ||
      main?.getBoundingClientRect().right ||
      viewportW;

    if (document.querySelector(".pattern-narrative-demo--sticky")) {
      errors.push("sticky demo markup present");
    }
    if (document.querySelector(".editorial-split--demo-right")) {
      errors.push("split demo beside copy present");
    }

    const hosts = [...document.querySelectorAll("[data-narrative-demo]")];
    const byId = {};
    hosts.forEach((h) => {
      byId[h.dataset.narrativeDemo] = (byId[h.dataset.narrativeDemo] || 0) + 1;
    });
    Object.entries(byId).forEach(([id, n]) => {
      if (n > 1) errors.push(`duplicate demo mount ${id} (${n}x)`);
    });

    hosts.forEach((host) => {
      const wrap = host.querySelector(".kw-stage-wrap");
      if (wrap?.classList.contains("is-stage-scaled")) {
        errors.push(`demo ${host.dataset.narrativeDemo} uses transform-scaled stage`);
      }
    });

    document.querySelectorAll(".editorial-statement--solo").forEach((st) => {
      const block = st.closest(".pattern-narrative-demo-block");
      if (!block || block.dataset.demoBlock === undefined) return;
      if (block.querySelector("[data-narrative-frame='statement']") === null) return;
      const demo = block.querySelector("[data-narrative-demo]");
      if (!demo) return;
      const sr = st.getBoundingClientRect();
      const dr = demo.getBoundingClientRect();
      if (sr.bottom > dr.top + 4 && hOverlap(sr, dr, 40)) {
        errors.push("statement overlaps demo horizontally in same band");
      }
      if (sr.width > 0 && sr.width < 280) {
        errors.push(`statement squeezed: ${Math.round(sr.width)}px wide`);
      }
    });

    hosts.forEach((host) => {
      const shell = host.querySelector(".stage-stage-shell");
      const canvas = host.querySelector(".kw-app-canvas") || host.querySelector(".kw-stage");
      const pins = [...host.querySelectorAll(".stage-pin")];
      const shellR = shell?.getBoundingClientRect();
      const canvasR = canvas?.getBoundingClientRect();
      if (shellR && canvasR && canvasR.right > containerR + 6) {
        errors.push(
          `demo ${host.dataset.narrativeDemo} canvas overflows container by ${Math.round(canvasR.right - containerR)}px`
        );
      }
      if (canvasR && canvasR.right > viewportW + 4) {
        errors.push(`demo ${host.dataset.narrativeDemo} exceeds viewport right`);
      }
      pins.forEach((pin, i) => {
        const pr = pin.getBoundingClientRect();
        if (shellR && (pr.right > shellR.right + 4 || pr.left < shellR.left - 4)) {
          errors.push(`pin ${i + 1} on ${host.dataset.narrativeDemo} outside shell`);
        }
      });
    });

    const prose = document.querySelector(".pattern-narrative-main .editorial-prose-main");
    if (prose) {
      const w = prose.getBoundingClientRect().width;
      if (w > 0 && w < 400) {
        errors.push(`prose main column ${Math.round(w)}px`);
      }
    }

    const docOverflow = document.documentElement.scrollWidth - viewportW;
    if (docOverflow > 12) {
      errors.push(`document horizontal overflow ${docOverflow}px`);
    }

    return { slug: s, errors };
  }, { slug });
}

async function waitForDemos(page) {
  await page.waitForFunction(
    () => {
      const hosts = [...document.querySelectorAll(".pattern-narrative-page [data-narrative-demo]")];
      if (!hosts.length) return true;
      return hosts.every((h) => {
        const stage = h.querySelector(".kw-stage");
        return stage && stage.children.length > 0;
      });
    },
    { timeout: 90000 }
  );
  await page.waitForTimeout(600);
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0;
        const step = () => {
          n += 1;
          if (n >= 3) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      })
  );
}

async function run() {
  const base = new URL(process.argv[2] || "http://127.0.0.1:8787/");
  const browser = await chromium.launch();
  const failures = [];

  const origin = base.origin;

  for (const width of WIDTHS) {
    const ctx = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: "dark",
    });
    await ctx.route(`${origin}/ax-guidebook**`, (route) => {
      const u = new URL(route.request().url());
      const pth = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
      route.continue({ url: `${origin}${pth}${u.search}` });
    });
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem("ax-guide-theme", "dark");
      } catch {}
    });

    for (const slug of SLUGS) {
      const page = await ctx.newPage();
      await page.goto(new URL(`patterns/${slug}/`, base).href, {
        waitUntil: "networkidle",
        timeout: 120000,
      });
      await page.waitForSelector(".pattern-narrative-page", { timeout: 60000 });
      await waitForDemos(page);
      const { errors } = await auditPage(page, slug);
      if (errors.length) {
        failures.push({ width, slug, errors });
      }
      await page.close();
    }
    await ctx.close();
  }

  await browser.close();

  if (failures.length) {
    console.error("Pattern narrative layout QA failed:");
    for (const f of failures) {
      console.error(`  ${f.width}px ${f.slug}:`);
      f.errors.forEach((e) => console.error(`    - ${e}`));
    }
    process.exit(1);
  }
  console.log(`OK: ${SLUGS.length} patterns × ${WIDTHS.length} widths`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});