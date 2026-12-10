/**
 * Inline theme-aware cover SVGs with stroke contrast + optional calm loop animation.
 */

const COVER_ANIM_IDS = new Set([
  "cover-2-1-show-who-acted",
  "cover-2-2-agents-never-pass-as-people",
  "cover-2-3-match-friction-to-risk",
  "cover-2-4-never-make-people-babysit",
  "cover-2-5-show-the-work",
  "cover-2-6-delegation-is-not-the-end-of-control",
  "cover-2-7-every-action-has-a-way-back",
  "cover-2-8-one-name-per-state",
  "cover-3-1-delegating-a-task",
  "cover-3-2-plan-and-scope",
  "cover-3-3-background-work-and-progress",
  "cover-3-4-approval-ladder",
  "cover-3-5-review-queue",
  "cover-3-6-undo-revert-log",
  "cover-3-7-errors-and-recovery",
  "cover-3-8-identity-presence-explainability",
  "cover-3-9-memory-and-context",
  "cover-3-10-many-agents-handoffs-conflicts",
  "cover-3-11-design-system-read-by-agents",
  "cover-4-state-vocabulary",
]);

/** Vector ids per cover (Figma export naming). */
const LAYERS = {
  "cover-2-1-show-who-acted": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-2-agents-never-pass-as-people": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-3-match-friction-to-risk": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-4-never-make-people-babysit": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-5-show-the-work": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-6-delegation-is-not-the-end-of-control": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-7-every-action-has-a-way-back": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-2-8-one-name-per-state": { actors: ["Actor"], paths: ["Path_main"], accents: ["Accent"] },
  "cover-3-1-delegating-a-task": { actors: ["Vector_18", "Vector_19"], paths: [], accents: ["Vector_9", "Vector_10"] },
  "cover-3-2-plan-and-scope": { actors: [], paths: ["Vector_96", "Vector_97"], accents: ["Vector_78", "Vector_79", "Vector_80"] },
  "cover-3-3-background-work-and-progress": {
    actors: ["Vector_32", "Vector_33"],
    paths: ["Vector_49"],
    accents: ["Vector_50"],
  },
  "cover-3-4-approval-ladder": {
    actors: ["Vector_26", "Vector_27", "Vector_28"],
    paths: ["Vector_50", "Vector_51"],
    accents: ["Vector_4", "Vector_5", "Vector_6", "Vector_7"],
  },
  "cover-3-5-review-queue": {
    actors: ["Vector_48", "Vector_49"],
    paths: ["Vector_51", "Vector_52", "Vector_53"],
    accents: ["Vector_42", "Vector_43"],
  },
  "cover-3-6-undo-revert-log": {
    actors: ["Vector_44", "Vector_45", "Vector_46"],
    paths: ["Vector_38"],
    accents: ["Vector_39", "Vector_40"],
  },
  "cover-3-7-errors-and-recovery": {
    actors: ["Vector_38"],
    paths: ["Vector_37", "Vector_21"],
    accents: ["Vector_2", "Vector_3"],
  },
  "cover-3-8-identity-presence-explainability": {
    actors: ["Vector_32", "Vector_33"],
    paths: ["Vector_25"],
    accents: ["Vector_15", "Vector_16"],
  },
  "cover-3-9-memory-and-context": {
    actors: ["Vector_40", "Vector_41", "Vector_45", "Vector_46"],
    paths: ["Vector_16"],
    accents: ["Vector_34", "Vector_35"],
  },
  "cover-3-10-many-agents-handoffs-conflicts": { actors: ["Vector_47", "Vector_48"], paths: ["Vector_46"], accents: [] },
  "cover-3-11-design-system-read-by-agents": { actors: ["Vector_43", "Vector_44", "Vector_45"], paths: [], accents: [] },
  "cover-4-state-vocabulary": {
    actors: ["Vector_9", "Vector_22", "Vector_30"],
    paths: ["Vector_34", "Vector_35"],
    accents: ["Vector_11", "Vector_24", "Vector_32"],
  },
};

function themeSuffix() {
  const t = document.documentElement.dataset.theme;
  if (t === "light" || t === "dark") return t;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function assetPrefix() {
  return document.querySelector('meta[name="ax-base"]')?.content || "/";
}

function wrapLayer(svg, id, className) {
  const el = svg.querySelector(`[id="${id}"]`);
  if (!el) return;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.classList.add(className, "ax-cover-anim");
  el.parentNode.insertBefore(g, el);
  g.appendChild(el);
}

function preparePaths(svg, ids) {
  ids.forEach((id) => {
    const el = svg.querySelector(`[id="${id}"]`);
    if (!el || el.tagName !== "path") return;
    try {
      el.setAttribute("pathLength", "1");
      el.setAttribute("vector-effect", "non-scaling-stroke");
    } catch {
      /* ignore */
    }
  });
}

function applyLayers(svg, base, animate) {
  const cfg = LAYERS[base];
  if (!cfg) return;
  (cfg.paths || []).forEach((id) => wrapLayer(svg, id, "ax-cover-path"));
  (cfg.actors || []).forEach((id) => wrapLayer(svg, id, "ax-cover-actor"));
  (cfg.accents || []).forEach((id) => wrapLayer(svg, id, "ax-cover-accent"));
  if (animate) {
    preparePaths(svg, cfg.paths || []);
  }
}

async function loadSvg(base, suffix) {
  const url = `${assetPrefix()}assets/covers-v2/${base}-${suffix}.svg`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`cover ${url} ${res.status}`);
  const text = await res.text();
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const svg = doc.querySelector("svg");
  if (!svg) throw new Error(`cover parse ${base}`);
  svg.removeAttribute("width");
  svg.removeAttribute("height");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  return svg;
}

async function mountHost(host) {
  const base = host.dataset.axCoverBase;
  if (!base) return;

  const size = host.dataset.axCoverSize || "header";
  const hoverPlay = host.hasAttribute("data-ax-cover-hover") && COVER_ANIM_IDS.has(base);
  const wantAnim = host.hasAttribute("data-ax-cover-animate") && COVER_ANIM_IDS.has(base);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = (hoverPlay || wantAnim) && !reduced;

  const suffix = themeSuffix();
  let svg;
  try {
    svg = await loadSvg(base, suffix);
  } catch {
    return;
  }

  host.innerHTML = "";
  host.classList.add(`ax-cover--${size}`);
  if (animate) {
    host.dataset.coverAnim = base;
    if (hoverPlay) host.classList.add("ax-cover--hover-play");
    else host.classList.remove("ax-cover--hover-play");
  } else {
    delete host.dataset.coverAnim;
    host.classList.remove("ax-cover--hover-play");
  }

  applyLayers(svg, base, animate);
  host.appendChild(svg);

  if (base === "cover-hero" && host.closest("[data-hero-visual]")) {
    window.dispatchEvent(new CustomEvent("hero-cover-ready", { detail: { host } }));
  }

  const prevImgs = host.parentElement?.querySelectorAll(`img.ax-cover[src*="${base}"]`);
  prevImgs?.forEach((img) => img.remove());
}

function observeHost(host) {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        host.classList.toggle("is-cover-paused", !e.isIntersecting);
      });
    },
    { rootMargin: "48px", threshold: 0.05 }
  );
  io.observe(host);
}

export async function initAxCovers(root = document) {
  const hosts = [...root.querySelectorAll("[data-ax-cover-base]")];
  await Promise.all(
    hosts.map(async (host) => {
      observeHost(host);
      await mountHost(host);
    })
  );

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".theme-toggle-btn")) return;
    setTimeout(() => {
      hosts.forEach((h) => mountHost(h));
    }, 0);
  });
}

if (document.body.classList.contains("site-multipage")) {
  initAxCovers();
}