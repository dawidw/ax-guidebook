/**
 * Editorial layout QA: landing, What is AX, /full/, all pattern narratives.
 * Real getBoundingClientRect after fonts + demo mount where applicable.
 */
import { chromium } from "playwright";

const PATTERN_SLUGS = [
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

const ROUTES = [
  { id: "landing", path: "/", waitSelector: ".landing-page--editorial", demos: false },
  {
    id: "what-is-ax",
    path: "what-is-ax/",
    waitSelector: ".what-is-ax-page--narrative",
    demos: false,
  },
  { id: "full", path: "full/", waitSelector: ".site-full-guide", demos: false },
  ...PATTERN_SLUGS.map((slug) => ({
    id: `pattern-${slug}`,
    path: `patterns/${slug}/`,
    waitSelector: ".pattern-narrative-page",
    demos: true,
  })),
];

function auditInPage(page, routeId) {
  return page.evaluate((id) => {
    const errors = [];
    const viewportW = document.documentElement.clientWidth;
    const minProse = viewportW < 620 ? 260 : 400;

    const scope =
      id === "landing"
        ? document.querySelector(".landing-page--editorial")
        : id === "what-is-ax"
          ? document.querySelector(".what-is-ax-page--narrative")
          : id === "full"
            ? document.querySelector(".site-full-guide") || document.body
            : document.querySelector(".pattern-narrative-page");

    if (!scope) return { errors: ["scope not found"] };

    if (scope.querySelector(".editorial-split--demo-right")) {
      errors.push("editorial-split--demo-right present");
    }

    if (id === "landing" && document.body.textContent.includes("Meet Ana: Prep Q1 renewals")) {
      errors.push("duplicate Meet Ana heading");
    }

    scope.querySelectorAll(".editorial-prose-main").forEach((main, idx) => {
      const w = main.getBoundingClientRect().width;
      if (w > 0 && w < minProse) {
        errors.push(`prose column ${idx + 1} too narrow: ${Math.round(w)}px`);
      }
    });

    scope.querySelectorAll(".editorial-prose-grid").forEach((grid, idx) => {
      const main = grid.querySelector(".editorial-prose-main");
      const gutter = grid.querySelector(".editorial-prose-gutter");
      if (!main || !gutter) return;
      const mr = main.getBoundingClientRect();
      const gr = gutter.getBoundingClientRect();
      const beside =
        gr.left < mr.right - 16 &&
        gr.right > mr.left + 16 &&
        gr.top < mr.bottom - 8 &&
        gr.bottom > mr.top + 8;
      if (viewportW < 1400 && beside) {
        errors.push(`gutter ${idx + 1} beside prose below 1400px (should stack)`);
      }
      if (beside && mr.width < 560 && viewportW >= 900) {
        errors.push(`prose+gutter crush in grid ${idx + 1}: prose ${Math.round(mr.width)}px`);
      }
    });

    const illus = scope.querySelector(".landing-meet-ana-illus");
    const cover =
      illus?.querySelector(".ax-cover-host") ||
      illus?.querySelector("svg") ||
      illus?.querySelector(".page-cover-illus");
    if (illus && cover) {
      const wr = illus.getBoundingClientRect();
      const cr = cover.getBoundingClientRect();
      const pad = wr.height - cr.height;
      if (pad > 96 && wr.height > cr.height * 1.65) {
        errors.push(`meet ana illustration box too tall (extra ${Math.round(pad)}px)`);
      }
    }

    if (id.startsWith("pattern-") || id === "what-is-ax" || id === "full") {
      const containerR =
        scope.querySelector(".pattern-narrative-shell")?.getBoundingClientRect().right ||
        scope.querySelector(".what-is-ax-narrative")?.getBoundingClientRect().right ||
        scope.getBoundingClientRect().right;

      if (scope.querySelector(".pattern-narrative-demo--sticky")) {
        errors.push("sticky demo markup present");
      }

      const hosts = [...scope.querySelectorAll("[data-narrative-demo]")];
      const byId = {};
      hosts.forEach((h) => {
        byId[h.dataset.narrativeDemo] = (byId[h.dataset.narrativeDemo] || 0) + 1;
      });
      Object.entries(byId).forEach(([demo, n]) => {
        if (n > 1) errors.push(`duplicate demo mount ${demo} (${n}x)`);
      });

      hosts.forEach((host) => {
        const wrap = host.querySelector(".kw-stage-wrap");
        if (wrap?.classList.contains("is-stage-scaled")) {
          errors.push(`demo ${host.dataset.narrativeDemo} uses transform-scaled stage`);
        }
        const shell = host.querySelector(".stage-stage-shell");
        const canvas = host.querySelector(".kw-app-canvas") || host.querySelector(".kw-stage");
        const canvasR = canvas?.getBoundingClientRect();
        if (canvasR && canvasR.right > containerR + 6) {
          errors.push(
            `demo ${host.dataset.narrativeDemo} overflows container by ${Math.round(canvasR.right - containerR)}px`
          );
        }
        if (canvasR && canvasR.right > viewportW + 4) {
          errors.push(`demo ${host.dataset.narrativeDemo} exceeds viewport`);
        }
        [...host.querySelectorAll(".stage-pin")].forEach((pin, i) => {
          const shellR = shell?.getBoundingClientRect();
          const pr = pin.getBoundingClientRect();
          if (shellR && (pr.right > shellR.right + 4 || pr.left < shellR.left - 4)) {
            errors.push(`pin ${i + 1} outside shell on ${host.dataset.narrativeDemo}`);
          }
        });
      });
    }

    const overflow = document.documentElement.scrollWidth - viewportW;
    if (overflow > 12) {
      errors.push(`document horizontal overflow ${overflow}px`);
    }

    const displays = [...scope.querySelectorAll(".editorial-statement--display")];
    for (let i = 1; i < displays.length; i++) {
      const a = displays[i - 1].getBoundingClientRect();
      const b = displays[i].getBoundingClientRect();
      const gap = b.top - a.bottom;
      if (gap < window.innerHeight * 0.92) {
        errors.push(
          `display statements ${i} and ${i + 1} only ${Math.round(gap)}px apart (need ~1 viewport)`
        );
      }
    }

    scope.querySelectorAll(".kw-main-body, .kw-pipeline, .kw-delegate-layout").forEach((el, i) => {
      if (el.scrollWidth > el.clientWidth + 4) {
        errors.push(`kw pane ${i + 1} clipped (${el.scrollWidth - el.clientWidth}px)`);
      }
    });

    displays.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.right > viewportW + 4) {
        errors.push(`display statement ${i + 1} overflows viewport`);
      }
    });

    return { errors };
  }, routeId);
}

async function waitForDemos(page) {
  const hostCount = await page.locator("[data-narrative-demo]").count();
  if (!hostCount) return;
  await page.waitForFunction(
    () => {
      const hosts = [...document.querySelectorAll("[data-narrative-demo]")];
      if (!hosts.length) return true;
      return hosts.every((h) => {
        const stage = h.querySelector(".kw-stage");
        return stage && stage.children.length > 0;
      });
    },
    { timeout: 120000 }
  );
  await page.waitForTimeout(800);
}

async function run() {
  const base = new URL(process.argv[2] || "http://127.0.0.1:8787/");
  const origin = base.origin;
  const browser = await chromium.launch();
  const failures = [];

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

    for (const route of ROUTES) {
      const page = await ctx.newPage();
      await page.goto(new URL(route.path, base).href, {
        waitUntil: "networkidle",
        timeout: 120000,
      });
      await page.waitForSelector(route.waitSelector, { timeout: 60000 });
      if (route.demos) await waitForDemos(page);
      const { errors } = await auditInPage(page, route.id);
      if (errors.length) failures.push({ width, route: route.id, errors });
      await page.close();
    }
    await ctx.close();
  }

  await browser.close();

  if (failures.length) {
    console.error("Editorial layout QA failed:");
    for (const f of failures) {
      console.error(`  ${f.width}px ${f.route}:`);
      f.errors.forEach((e) => console.error(`    - ${e}`));
    }
    process.exit(1);
  }
  console.log(`OK: ${ROUTES.length} routes × ${WIDTHS.length} widths`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});