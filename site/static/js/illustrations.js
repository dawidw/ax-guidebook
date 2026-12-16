/** Inline Kettlewick-style illustrations (v2) with theme CSS variables on :root */

export const ILLUSTRATIONS = {
  hero: {
    src: "assets/illustrations-v2/hero-shared-workbench.svg",
    width: 400,
    height: 320,
  },
  "pattern-1-delegating-a-task": {
    src: "assets/illustrations-v2/3-1-delegating-a-task.svg",
    width: 400,
    height: 320,
  },
  "pattern-2-plan-and-scope": {
    src: "assets/illustrations-v2/3-2-plan-and-scope.svg",
    width: 400,
    height: 320,
  },
  "pattern-3-background-work-and-progress": {
    src: "assets/illustrations-v2/3-3-background-work-and-progress.svg",
    width: 400,
    height: 320,
  },
  "pattern-4-asking-for-approval-the-approval-ladde": {
    src: "assets/illustrations-v2/3-4-approval-ladder.svg",
    width: 400,
    height: 320,
  },
  "pattern-5-handing-off-the-result-the-review-queu": {
    src: "assets/illustrations-v2/3-5-review-queue.svg",
    width: 400,
    height: 320,
  },
  "pattern-6-undo-and-the-revert-log": {
    src: "assets/illustrations-v2/3-6-undo-revert-log.svg",
    width: 400,
    height: 320,
  },
  "pattern-7-errors-and-recovery": {
    src: "assets/illustrations-v2/3-7-errors-and-recovery.svg",
    width: 400,
    height: 320,
  },
  "pattern-8-identity-presence-and-explainability": {
    src: "assets/illustrations-v2/3-8-identity-presence-explainability.svg",
    width: 400,
    height: 320,
  },
  "pattern-9-memory-and-context": {
    src: "assets/illustrations-v2/3-9-memory-and-context.svg",
    width: 400,
    height: 320,
  },
  "pattern-10-many-agents-handoffs-and-conflicts": {
    src: "assets/illustrations-v2/3-10-many-agents-handoffs-conflicts.svg",
    width: 400,
    height: 320,
  },
  "pattern-11-your-design-system-read-by-agents": {
    src: "assets/illustrations-v2/3-11-design-system-read-by-agents.svg",
    width: 400,
    height: 320,
  },
  "state-vocabulary": {
    src: "assets/illustrations-v2/4-state-vocabulary.svg",
    width: 400,
    height: 320,
  },
};

export function prepareSvgMarkup(svgText) {
  let svg = svgText.replace(/@media\s*\(prefers-color-scheme:\s*light\)\{[^}]*\}/g, "");
  svg = svg.replace(/\swidth="[^"]*"/, "");
  svg = svg.replace(/\sheight="[^"]*"/, "");
  if (!svg.includes('class="illus-inline"')) {
    svg = svg.replace("<svg", '<svg class="illus-inline"');
  }
  return svg;
}

function assetUrl(src) {
  if (src.startsWith("http") || src.startsWith("/")) return src;
  const base = document.querySelector('meta[name="ax-base"]')?.getAttribute("content") || "/";
  return `${base.replace(/\/?$/, "/")}${src.replace(/^\//, "")}`;
}

export async function fetchInlineSvg(src) {
  const url = assetUrl(src);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}`);
  return prepareSvgMarkup(await res.text());
}

export async function mountIllustrations() {
  const multipage = document.body.classList.contains("site-multipage");
  const tasks = [];

  const heroSlot = document.querySelector("[data-illus-slot='hero']");
  if (heroSlot && ILLUSTRATIONS.hero) {
    tasks.push(
      fetchInlineSvg(ILLUSTRATIONS.hero.src).then((svg) => {
        heroSlot.innerHTML = svg;
      })
    );
  }

  Object.entries(ILLUSTRATIONS).forEach(([id, meta]) => {
    if (id === "hero") return;
    const section = document.getElementById(id);
    if (!section || section.querySelector(".chapter-illus")) return;
    if (multipage && section.closest(".pattern-more-body, .guide-body")) return;
    const fullGuide = document.body.classList.contains("site-full-guide");
    tasks.push(
      fetchInlineSvg(meta.src).then((svg) => {
        const wrap = document.createElement("div");
        wrap.className = "chapter-illus";
        wrap.innerHTML = svg;
        if (fullGuide) {
          const slot = section.querySelector(".pattern-full-cover");
          if (slot) {
            slot.appendChild(wrap);
            return;
          }
        }
        const anchor = section.querySelector(".pattern-title") || section.querySelector("h2");
        if (anchor) anchor.insertAdjacentElement("afterend", wrap);
        else section.prepend(wrap);
      })
    );
  });

  await Promise.all(tasks);
}