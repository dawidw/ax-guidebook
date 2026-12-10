import { SYSTEMS } from "./systems.js";
import { HERO_ACTIVE, HERO_VARIANTS } from "./hero.js";
import { mountAllDemos, mountDemo } from "./demos/registry.js";
import { initInspector } from "./components/inspector.js";
import { mountIllustrations } from "./illustrations.js";

const TOC = [
  { id: "hero", label: "Start" },
  { id: "how-to-read", label: "How to read" },
  { id: "what-ax", label: "1. What AX is" },
  { id: "principles", label: "2. Principles" },
  { id: "patterns-intro", label: "3. Patterns" },
  { id: "pattern-1-delegating-a-task", label: "3.1 Delegating", pattern: true },
  { id: "pattern-2-plan-and-scope", label: "3.2 Plan and scope", pattern: true },
  { id: "pattern-3-background-work-and-progress", label: "3.3 Background work", pattern: true },
  { id: "pattern-4-asking-for-approval-the-approval-ladde", label: "3.4 Approval ladder", pattern: true },
  { id: "pattern-5-handing-off-the-result-the-review-queu", label: "3.5 Review queue", pattern: true },
  { id: "pattern-6-undo-and-the-revert-log", label: "3.6 Undo", pattern: true },
  { id: "pattern-7-errors-and-recovery", label: "3.7 Errors", pattern: true },
  { id: "pattern-8-identity-presence-and-explainability", label: "3.8 Identity", pattern: true },
  { id: "pattern-9-memory-and-context", label: "3.9 Memory", pattern: true },
  { id: "pattern-10-many-agents-handoffs-and-conflicts", label: "3.10 Many agents", pattern: true },
  { id: "pattern-11-your-design-system-read-by-agents", label: "3.11 Design system for agents", pattern: true },
  { id: "state-vocabulary", label: "4. State and copy" },
  { id: "checklist", label: "5. Checklist" },
  { id: "market", label: "6. Market snapshot" },
  { id: "closing", label: "Closing" },
  { id: "sources", label: "Sources" },
];

function applyHero() {
  const key = HERO_ACTIVE in HERO_VARIANTS ? HERO_ACTIVE : "A";
  const h = HERO_VARIANTS[key];
  const title = document.getElementById("hero-title");
  const sub = document.getElementById("hero-sub");
  const primary = document.getElementById("hero-primary");
  const secondary = document.getElementById("hero-secondary");
  if (title) title.textContent = h.title;
  if (sub) sub.textContent = h.subhead;
  const base = document.querySelector('meta[name="ax-base"]')?.getAttribute("content") || "";
  if (primary) {
    primary.textContent = h.primary.label;
    primary.href = h.primary.href.startsWith("#") ? h.primary.href : base + h.primary.href;
  }
  if (secondary) {
    secondary.textContent = h.secondary.label;
    secondary.href = h.secondary.href.startsWith("#") ? h.secondary.href : base + h.secondary.href;
  }
  document.title = `${h.title} · AX Guidebook`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", h.subhead);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", h.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", h.subhead);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", h.title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", h.subhead);
}

function buildToc() {
  const list = document.getElementById("toc-list");
  if (!list) return;
  list.innerHTML = TOC.map(
    (item) =>
      `<li class="${item.pattern ? "toc-pattern" : ""}"><a href="#${item.id}">${item.label}</a></li>`
  ).join("");

  const links = list.querySelectorAll("a");
  const sections = TOC.map((t) => document.getElementById(t.id)).filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((a) => {
          a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
  );
  sections.forEach((s) => observer.observe(s));
}

function initProgress() {
  const bar = document.getElementById("read-progress");
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop || document.body.scrollTop;
    const height = doc.scrollHeight - doc.clientHeight;
    const pct = height > 0 ? Math.min(100, Math.round((scrollTop / height) * 100)) : 0;
    bar.style.width = `${pct}%`;
    bar.setAttribute("aria-valuenow", String(pct));
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function initTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  const stored = () => {
    try {
      return localStorage.getItem("ax-guide-theme");
    } catch {
      return null;
    }
  };

  const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

  const effectiveTheme = () => root.dataset.theme || (systemDark() ? "dark" : "light");

  const themeButtons = () =>
    document.querySelectorAll("#theme-toggle, #theme-toggle-footer, .theme-toggle-btn");

  const syncBtn = () => {
    const t = effectiveTheme();
    themeButtons().forEach((b) => {
      b.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      b.querySelector(".icon-theme-light")?.toggleAttribute("hidden", t === "light");
      b.querySelector(".icon-theme-dark")?.toggleAttribute("hidden", t === "dark");
    });
    if (btn && !btn.querySelector(".icon-theme-dark")) {
      btn.textContent = t === "dark" ? "Light" : "Dark";
    }
  };

  syncBtn();

  document.addEventListener("click", (e) => {
    const hit = e.target.closest("#theme-toggle, #theme-toggle-footer, .theme-toggle-btn");
    if (!hit) return;
    const next = effectiveTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("ax-guide-theme", next);
    } catch {}
    syncBtn();
  });
}

function initTocMobile() {
  const toggle = document.getElementById("toc-toggle");
  const toc = document.getElementById("site-toc");
  toggle?.addEventListener("click", () => {
    const open = toc?.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  toc?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      toc.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });
}

function renderSystemsTable() {
  const tbody = document.getElementById("systems-body");
  if (!tbody) return;
  tbody.innerHTML = SYSTEMS.map(
    (s) => `<tr data-deep="${s.deep}" data-docs="${s.hasMcp || s.hasLlms}">
      <th scope="row"><a href="${s.url}" rel="noopener noreferrer">${s.name}</a></th>
      <td>${s.owner}</td>
      <td>${s.patterns}</td>
      <td>${s.components}</td>
      <td>${s.docs}</td>
    </tr>`
  ).join("");
}

function bindFilters() {
  const buttons = document.querySelectorAll(".filters-compact .filter-btn");
  const rows = () => document.querySelectorAll("#systems-body tr");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const f = btn.dataset.filter;
      rows().forEach((row) => {
        let show = true;
        if (f === "deep") show = row.dataset.deep === "true";
        else if (f === "docs") show = row.dataset.docs === "true";
        row.hidden = !show;
      });
    });
  });
}

const CHECKLIST_KEY = "ax-guidebook-checklist";

function initChecklist() {
  const form = document.getElementById("checklist-form");
  if (!form) return;
  const boxes = form.querySelectorAll("[data-checklist]");
  const progressEl = document.createElement("p");
  progressEl.className = "checklist-progress";
  form.prepend(progressEl);

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_KEY) || "{}");
    } catch {
      return {};
    }
  })();

  const updateProgress = () => {
    const total = boxes.length;
    let done = 0;
    boxes.forEach((b) => {
      if (b.checked) done += 1;
    });
    progressEl.textContent = `${done} of ${total} checked`;
  };

  boxes.forEach((box) => {
    if (saved[box.name]) box.checked = true;
    box.addEventListener("change", () => {
      const state = {};
      boxes.forEach((b) => {
        state[b.name] = b.checked;
      });
      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
      } catch {}
      updateProgress();
    });
  });
  updateProgress();
}

function markProposalPatterns() {
  document.querySelectorAll(".pattern").forEach((article) => {
    const meta = article.querySelector(".meta-line");
    const statusLine = meta?.textContent?.includes("Status: Proposal");
    const title = article.querySelector(".pattern-title");
    if (statusLine && title && !title.querySelector(".label.proposal")) {
      const span = document.createElement("span");
      span.className = "label proposal";
      span.textContent = "Proposal";
      title.appendChild(span);
    }
  });
}

function initMultipageTheme() {
  initTheme();
}

function initLandingTicker() {
  const el = document.querySelector("[data-hero-ticker]");
  if (!el) return;
  const states = [
    { t: "Queued", tail: "Prep Q1 renewals · Research agent", person: false },
    { t: "Planning", tail: "Prep Q1 renewals · Research agent", person: false },
    { t: "Working", tail: "Prep Q1 renewals · Research agent · 1/3", person: false },
    { t: "Needs input", tail: "Prep Q1 renewals · Research agent · 2/3", person: true },
    { t: "Ready for review", tail: "Prep Q1 renewals · Research agent", person: true },
    { t: "Completed", tail: "Prep Q1 renewals · Research agent", person: false, done: true },
  ];
  const visual = document.querySelector("[data-hero-visual]");
  const illusSync = document.querySelector("[data-hero-illus-sync]");

  const syncKey = (label) =>
    label
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const render = (s) => {
    const cls = ["hero-status-pill", s.person && "kw-person", s.done && "is-done"].filter(Boolean).join(" ");
    el.className = cls;
    el.innerHTML = `<span class="status-dot" aria-hidden="true"></span><span><span class="${s.person ? "kw-person" : ""}">${s.t}</span> · ${s.tail}</span>`;
    const key = syncKey(s.t);
    visual?.setAttribute("data-hero-sync", key);
    if (illusSync) {
      illusSync.textContent = s.t;
      illusSync.className = [
        "hero-illus-status",
        s.person && "kw-person",
        s.done && "is-done",
      ]
        .filter(Boolean)
        .join(" ");
    }
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    render(states[3]);
    return;
  }
  let i = 0;
  let loops = 0;
  const tick = () => {
    render(states[i % states.length]);
    i += 1;
    if (i % states.length === 0) loops += 1;
    if (loops < 2) setTimeout(tick, 2800);
  };
  tick();
}

function initMobileMenu() {
  const btn = document.getElementById("mobile-menu");
  const sheet = document.getElementById("mobile-sheet");
  const overlay = document.getElementById("mobile-overlay");
  const close = () => {
    sheet?.setAttribute("hidden", "");
    overlay?.setAttribute("hidden", "");
    btn?.setAttribute("aria-expanded", "false");
  };
  btn?.addEventListener("click", () => {
    const open = sheet?.hasAttribute("hidden");
    if (open) {
      sheet.removeAttribute("hidden");
      overlay?.removeAttribute("hidden");
      btn.setAttribute("aria-expanded", "true");
    } else close();
  });
  overlay?.addEventListener("click", (e) => {
    e.preventDefault();
    close();
  });
  sheet?.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
}

function initExpandAll() {
  document.querySelectorAll("[data-expand-all]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ax-expander").forEach((d) => {
        d.open = true;
      });
    });
  });
  const ft = document.getElementById("full-text-toggle");
  if (ft) {
    try {
      ft.checked = localStorage.getItem("ax-fulltext") === "1";
      if (ft.checked) document.querySelectorAll(".ax-expander").forEach((d) => (d.open = true));
    } catch {}
    ft.addEventListener("change", () => {
      try {
        localStorage.setItem("ax-fulltext", ft.checked ? "1" : "0");
      } catch {}
      document.querySelectorAll(".ax-expander").forEach((d) => (d.open = ft.checked));
    });
  }
}

async function bootMultipage() {
  initMultipageTheme();
  initMobileMenu();
  if (!document.getElementById("demo-meta")) {
    initInspector();
  }
  initLandingTicker();
  initExpandAll();
  await mountIllustrations();
}

async function bootFull() {
  applyHero();
  buildToc();
  initProgress();
  initTheme();
  initTocMobile();
  renderSystemsTable();
  bindFilters();
  initChecklist();
  markProposalPatterns();
  await mountIllustrations();
  mountAllDemos();
}

async function boot() {
  if (document.body.classList.contains("site-full-guide")) {
    await bootFull();
    return;
  }
  if (document.body.classList.contains("site-multipage")) {
    await bootMultipage();
    return;
  }
  await bootFull();
}

boot();