/**
 * Landing hero: agent card motion synced to status pill (one timer).
 */

const META_TASK_AGENT = "Prep Q1 renewals · Research agent";
const META_PROGRESS = "1/3";

export const HERO_SCENE_STATES = [
  { id: "queued", label: "Queued", progress: false, person: false, done: false, dwell: 2600 },
  { id: "planning", label: "Planning", progress: false, person: false, done: false, dwell: 2600 },
  { id: "working", label: "Working", progress: true, person: false, done: false, dwell: 2800 },
  { id: "needs-input", label: "Needs input", progress: true, person: true, done: false, dwell: 2600 },
  { id: "ready-for-review", label: "Ready for review", progress: false, person: true, done: false, dwell: 2600 },
  { id: "completed", label: "Completed", progress: false, person: false, done: true, dwell: 2600 },
];

const ACTIVE_IDS = ["Vector_46", "Vector_47", "Vector_48", "Vector_49", "Vector_50", "Vector_51"];
const SLOT_ID_GROUPS = [
  ["Vector_22", "Vector_23", "Vector_24", "Vector_25", "Vector_26", "Vector_27"],
  ["Vector_28", "Vector_29", "Vector_30", "Vector_31", "Vector_32", "Vector_33"],
  ["Vector_34", "Vector_35", "Vector_36", "Vector_37", "Vector_38", "Vector_39"],
  ["Vector_40", "Vector_41", "Vector_42", "Vector_43", "Vector_44", "Vector_45"],
];
const PERSON_IDS = ["Vector_3", "Vector_4"];
const PLAN_PATH_IDS = ["Vector_52", "Vector_53"];
const BOX_IDS = ["Vector_54", "Vector_55", "Vector_56", "Vector_57", "Vector_58", "Vector_59"];

function groupParts(svg, ids, className) {
  const els = ids.map((id) => svg.querySelector(`[id="${id}"]`)).filter(Boolean);
  if (!els.length) return null;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.classList.add(...className.split(/\s+/));
  els[0].parentNode.insertBefore(g, els[0]);
  els.forEach((el) => g.appendChild(el));
  return g;
}

function bboxCenter(el) {
  const b = el.getBBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

function addCheck(slotG) {
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("r", "4");
  c.setAttribute("class", "hero-slot-check");
  c.setAttribute("cx", "0");
  c.setAttribute("cy", "0");
  c.setAttribute("fill", "none");
  c.setAttribute("stroke", "currentColor");
  c.setAttribute("stroke-width", "1.2");
  const b = slotG.getBBox();
  c.setAttribute("cx", String(b.x + b.width * 0.72));
  c.setAttribute("cy", String(b.y + b.height * 0.28));
  const tick = document.createElementNS("http://www.w3.org/2000/svg", "path");
  tick.setAttribute("class", "hero-slot-check-tick");
  tick.setAttribute("d", `M${Number(c.getAttribute("cx")) - 2.5} ${c.getAttribute("cy")} l2 2 4-4.5`);
  tick.setAttribute("fill", "none");
  tick.setAttribute("stroke", "currentColor");
  tick.setAttribute("stroke-width", "1");
  tick.setAttribute("stroke-linecap", "round");
  tick.setAttribute("stroke-linejoin", "round");
  slotG.appendChild(c);
  slotG.appendChild(tick);
}

export function prepareHeroSvg(svg) {
  const root = svg.querySelector("g") || svg;
  const active = groupParts(root, ACTIVE_IDS, "hero-active-card");
  SLOT_ID_GROUPS.forEach((ids, i) => {
    const slot = groupParts(root, ids, `hero-slot hero-slot-${i}`);
    addCheck(slot);
  });
  groupParts(root, PERSON_IDS, "hero-person");
  PLAN_PATH_IDS.forEach((id) => {
    const el = svg.querySelector(`[id="${id}"]`);
    if (el) el.classList.add("hero-plan-path");
  });
  groupParts(root, BOX_IDS, "hero-box");

  const home = bboxCenter(active);
  const start = bboxCenter(svg.querySelector('[id="Vector_60"]') || active);
  const slot4 = bboxCenter(svg.querySelector(".hero-slot-3") || active);
  const box = bboxCenter(svg.querySelector(".hero-box") || active);
  const reviewPoint = {
    x: slot4.x + (box.x - slot4.x) * 0.38,
    y: slot4.y + (box.y - slot4.y) * 0.38,
  };

  const pose = (target) => ({
    x: Math.round((target.x - home.x) * 10) / 10,
    y: Math.round((target.y - home.y) * 10) / 10,
  });

  const pQueued = pose(start);
  const pWorking = pose(slot4);
  const pPerson = pose(reviewPoint);
  const pBox = pose(box);

  svg.classList.add("hero-workbench-svg");
  svg.style.setProperty("--hero-x-queued", `${pQueued.x}px`);
  svg.style.setProperty("--hero-y-queued", `${pQueued.y}px`);
  svg.style.setProperty("--hero-x-working", `${pWorking.x}px`);
  svg.style.setProperty("--hero-y-working", `${pWorking.y}px`);
  svg.style.setProperty("--hero-x-person", `${pPerson.x}px`);
  svg.style.setProperty("--hero-y-person", `${pPerson.y}px`);
  svg.style.setProperty("--hero-x-box", `${pBox.x}px`);
  svg.style.setProperty("--hero-y-box", `${pBox.y}px`);

  return { svg, active };
}

function ensurePillStructure(pill) {
  if (pill.querySelector("[data-pill-label-a]")) return;
  const first = HERO_SCENE_STATES[0];
  let stack = pill.closest(".hero-status-stack");
  if (!stack && pill.parentElement) {
    stack = document.createElement("div");
    stack.className = "hero-status-stack";
    stack.setAttribute("aria-live", "polite");
    pill.parentElement.insertBefore(stack, pill);
    stack.appendChild(pill);
  }
  if (stack && !stack.querySelector("[data-hero-status-meta]")) {
    const meta = document.createElement("p");
    meta.className = "hero-status-meta";
    meta.dataset.heroStatusMeta = "";
    meta.innerHTML = `<span data-pill-meta-static>${META_TASK_AGENT}</span><span data-pill-meta-progress hidden></span>`;
    stack.appendChild(meta);
  }
  pill.innerHTML = `<span class="status-dot" aria-hidden="true"></span>
    <span class="hero-pill-label-stack">
      <span class="hero-pill-label is-visible" data-pill-label-a>${first.label}</span>
      <span class="hero-pill-label" data-pill-label-b></span>
    </span>`;
}

function crossfadeLabel(container, selectorA, selectorB, text) {
  const a = container.querySelector(selectorA);
  const b = container.querySelector(selectorB);
  if (!a || !b) return;
  if (a.textContent === text || b.textContent === text) return;
  if (a.classList.contains("is-visible")) {
    b.textContent = text;
    a.classList.remove("is-visible");
    b.classList.add("is-visible");
    a.setAttribute("aria-hidden", "true");
    b.removeAttribute("aria-hidden");
  } else {
    a.textContent = text;
    b.classList.remove("is-visible");
    a.classList.add("is-visible");
    b.setAttribute("aria-hidden", "true");
    a.removeAttribute("aria-hidden");
  }
}

function applyScene(svg, phase, checks, accent, personLit, boxDone) {
  svg.dataset.heroPhase = phase;
  svg.dataset.heroChecks = String(checks);
  svg.toggleAttribute("data-hero-accent", accent);
  svg.toggleAttribute("data-hero-person-lit", personLit);
  svg.toggleAttribute("data-hero-box-done", boxDone);
}

function applyPill(pill, state) {
  const cls = ["hero-status-pill", state.person && "kw-person", state.done && "is-done"]
    .filter(Boolean)
    .join(" ");
  pill.className = cls;
  crossfadeLabel(pill, "[data-pill-label-a]", "[data-pill-label-b]", state.label);
  const stack = pill.closest(".hero-status-stack");
  const progressEl = stack?.querySelector("[data-pill-meta-progress]");
  if (progressEl) {
    if (state.progress) {
      progressEl.textContent = ` · ${META_PROGRESS}`;
      progressEl.hidden = false;
    } else {
      progressEl.textContent = "";
      progressEl.hidden = true;
    }
  }
  const metaSuffix = state.progress ? ` · ${META_PROGRESS}` : "";
  pill.setAttribute("aria-label", `${state.label}. ${META_TASK_AGENT}${metaSuffix}`);
}

function sceneVisuals(stateId) {
  switch (stateId) {
    case "queued":
      return { checks: 0, accent: false, personLit: false, boxDone: false };
    case "planning":
      return { checks: 0, accent: false, personLit: false, boxDone: false };
    case "working":
      return { checks: 4, accent: false, personLit: false, boxDone: false };
    case "needs-input":
      return { checks: 4, accent: true, personLit: true, boxDone: false };
    case "ready-for-review":
      return { checks: 4, accent: false, personLit: true, boxDone: false };
    case "completed":
      return { checks: 4, accent: false, personLit: false, boxDone: true };
    default:
      return { checks: 0, accent: false, personLit: false, boxDone: false };
  }
}

export async function waitForHeroSvg(visualWrap, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const svg = visualWrap?.querySelector(".ax-cover-host svg");
    if (svg) return svg;
    await new Promise((r) => setTimeout(r, 50));
  }
  return null;
}

let loopTimer = null;

export function startHeroScene({ pill, visualWrap, visualOuter }) {
  if (!pill || !visualWrap) return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ensurePillStructure(pill);

  let svg = null;
  let index = 0;
  let loops = 0;

  const runState = (state) => {
    visualWrap.setAttribute("data-hero-sync", state.id);
    visualOuter?.setAttribute("data-hero-sync", state.id);
    applyPill(pill, state);
    if (svg) {
      const v = sceneVisuals(state.id);
      applyScene(svg, state.id, v.checks, v.accent, v.personLit, v.boxDone);
    }
  };

  const schedule = () => {
    if (reduced) {
      runState(HERO_SCENE_STATES[3]);
      return;
    }
    const state = HERO_SCENE_STATES[index % HERO_SCENE_STATES.length];
    runState(state);
    index += 1;
    if (index % HERO_SCENE_STATES.length === 0) loops += 1;
    if (loops >= 2) return;
    loopTimer = window.setTimeout(schedule, state.dwell);
  };

  const boot = async () => {
    svg = await waitForHeroSvg(visualWrap);
    if (!svg) return;
    if (!svg.classList.contains("hero-workbench-svg")) prepareHeroSvg(svg);
    if (reduced) {
      runState(HERO_SCENE_STATES[3]);
      return;
    }
    index = 0;
    loops = 0;
    if (loopTimer) clearTimeout(loopTimer);
    schedule();
  };

  boot();

  const onReady = (e) => {
    const host = e.detail?.host;
    if (!host?.closest("[data-hero-visual]")) return;
    boot();
  };
  window.addEventListener("hero-cover-ready", onReady);

  return () => {
    if (loopTimer) clearTimeout(loopTimer);
    window.removeEventListener("hero-cover-ready", onReady);
  };
}