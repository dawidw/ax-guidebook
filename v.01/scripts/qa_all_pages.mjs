import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const HOST = "http://127.0.0.1:8787";
const OUT = "/cursor/stores/self/compare/qa";
const BASE = "/ax-guidebook";
const PATTERNS = [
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

const PAGES = [
  { id: "landing", path: `${BASE}/` },
  { id: "what-is-ax", path: `${BASE}/what-is-ax/` },
  { id: "principles", path: `${BASE}/principles/` },
  { id: "patterns-index", path: `${BASE}/patterns/` },
  ...PATTERNS.map((s) => ({ id: `pattern-${s}`, path: `${BASE}/patterns/${s}/` })),
  { id: "state-vocabulary", path: `${BASE}/state-vocabulary/` },
  { id: "checklist", path: `${BASE}/checklist/` },
  { id: "market", path: `${BASE}/market/` },
];

function isUnstyledButton(btn) {
  if (btn.closest(".kw-stage")) return false;
  const cs = getComputedStyle(btn);
  const bg = cs.backgroundColor;
  const transparent = bg === "rgba(0, 0, 0, 0)" || bg === "transparent";
  const bw = cs.borderWidth;
  const noBorder = bw === "0px" || bw === "medium";
  const noRadius = cs.borderRadius === "0px";
  return transparent && noBorder && noRadius;
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const results = [];

  for (const theme of ["dark", "light"]) {
    for (const width of [1440, 1280, 1024, 768, 390]) {
      const ctx = await browser.newContext({
        viewport: { width, height: Math.max(900, width === 390 ? 1200 : 900) },
        colorScheme: theme,
      });
      await ctx.addInitScript((t) => {
        try {
          localStorage.setItem("ax-guide-theme", t);
        } catch {}
      }, theme);
      await ctx.route(`${HOST}/ax-guidebook**`, (route) => {
        const u = new URL(route.request().url());
        const pth = u.pathname.replace(/^\/ax-guidebook/, "") || "/";
        route.continue({ url: `${HOST}${pth}${u.search}${u.hash}` });
      });

      for (const page of PAGES) {
        const p = await ctx.newPage();
        const consoleErrors = [];
        p.on("pageerror", (e) => consoleErrors.push(String(e)));
        p.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        });
        const key = `${page.id}-${width}-${theme}`;
        let fail = [];

        try {
          const res = await p.goto(`${HOST}${page.path}`, { waitUntil: "networkidle", timeout: 60000 });
          if (!res?.ok()) fail.push(`HTTP ${res?.status()}`);
          await p.waitForTimeout(800);

          await p.screenshot({
            path: path.join(OUT, `qa-${page.id}-${width}-${theme}.png`),
            fullPage: true,
          });

          fail = await p.evaluate((fnSource) => {
            const isUnstyledButton = new Function(`return (${fnSource})`)();
            const issues = [];
            const text = document.body?.innerText || "";
            if (/\b&amp;quot;|&quot;/.test(document.body?.innerText || "")) {
              issues.push("visible &quot; entity in page text");
            }
            if (/\bundefined\b/i.test(text)) issues.push("body contains 'undefined'");
            if (/\bNaN\b/.test(text)) issues.push("body contains 'NaN'");
            if (/QueuedPlanning|WorkingWorkingNeeds/i.test(text)) {
              issues.push("glued state labels detected");
            }
            if (document.documentElement.scrollWidth > window.innerWidth + 2) {
              issues.push(
                `horizontal overflow ${document.documentElement.scrollWidth} > ${window.innerWidth}`
              );
            }

            document.querySelectorAll(".stage-stage-shell").forEach((el) => {
              const r = el.getBoundingClientRect();
              if (r.width > 0 && r.width < 320) {
                issues.push(`pattern stage shell too narrow: ${Math.round(r.width)}px`);
              }
            });

            document
              .querySelectorAll(".two-flows-stage-host, .state-vocab-stage")
              .forEach((el) => {
                const r = el.getBoundingClientRect();
                const hasKw = el.querySelector(".kw-window, .kw-stage, .kw-shell");
                if (r.width > 0 && r.width < 200 && hasKw) {
                  issues.push(`demo host too narrow: ${Math.round(r.width)}px on ${el.className}`);
                }
              });

            const skipGlued = [
              ".kw-stage",
              ".kw-stage-wrap",
              ".two-flows-stage-host",
              ".stage-stage-shell",
              ".inspector-panel",
              ".footer-links",
              ".hero-ctas",
              ".landing-pattern-card",
              ".landing-principle-card",
              ".tl-legend-chips",
              ".moment-pills",
              ".hero-byline",
              ".two-flows-step",
              ".market-filters",
            ].join(",");

            const isInline = (el) => {
              if (!el || el.nodeType !== 1) return false;
              const d = getComputedStyle(el).display;
              return d === "inline" || d === "inline-block";
            };
            const glued = [];
            const walk = (parent) => {
              for (const el of parent.children) {
                if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.hidden) continue;
                if (el.matches(skipGlued) || el.closest(skipGlued)) {
                  continue;
                }
                const next = el.nextElementSibling;
                if (next && isInline(el) && isInline(next)) {
                  const a = (el.textContent || "").replace(/\s+$/, "");
                  const b = (next.textContent || "").replace(/^\s+/, "");
                  if (a && b && !/\s$/.test(el.textContent || "") && !/^\s/.test(next.textContent || "")) {
                    glued.push(`${a.slice(-24)}|${b.slice(0, 24)}`);
                  }
                }
                walk(el);
              }
            };
            walk(document.querySelector("main") || document.body);
            if (glued.length) issues.push(`glued inline text (${glued.slice(0, 3).join("; ")})`);

            document.querySelectorAll("main button, main [role='tablist'] button").forEach((btn) => {
              if (isUnstyledButton(btn)) {
                issues.push(`unstyled button: ${(btn.textContent || "").trim().slice(0, 48)}`);
              }
            });

            document.querySelectorAll(".landing-principles-grid, .landing-patterns-grid").forEach((grid) => {
              const cards = [...grid.children];
              const last = cards[cards.length - 1];
              if (!last) return;
              const r = last.getBoundingClientRect();
              if (r.right > window.innerWidth + 2) {
                issues.push(`landing grid clips last card (${Math.round(r.right)}px)`);
              }
            });

            return issues.slice(0, 12);
          }, isUnstyledButton.toString());

          if (consoleErrors.length) {
            fail.push(...consoleErrors.slice(0, 5).map((e) => `console: ${e.slice(0, 160)}`));
          }
        } catch (e) {
          fail.push(String(e));
        }

        results.push({ key, page: page.id, width, theme, pass: fail.length === 0, fail });
        await p.close();
      }
      await ctx.close();
    }
  }

  await browser.close();
  await writeFile(path.join(OUT, "qa-results.json"), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.pass);
  console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length }, null, 2));
  if (failed.length) {
    console.error(failed);
    process.exitCode = 1;
  }
}

run();