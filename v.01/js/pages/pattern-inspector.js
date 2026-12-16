import { renderPartList } from "../components/callouts.js";
import { initExpanders } from "../components/expander.js";

function readJson(id) {
  const el = document.getElementById(id);
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setInspectorTab(inspector, activeTab) {
  const tabs = [...inspector.querySelectorAll(".inspector-tabs [role=tab]")];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  tabs.forEach((tab, i) => {
    const on = tab === activeTab;
    tab.setAttribute("aria-selected", on ? "true" : "false");
    tab.tabIndex = on ? 0 : -1;
    if (panels[i]) panels[i].hidden = !on;
  });
}

function wireInspectorTabs(inspector) {
  const tabs = [...inspector.querySelectorAll(".inspector-tabs [role=tab]")];
  if (!tabs.length) return;
  setInspectorTab(inspector, tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0]);
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setInspectorTab(inspector, tab));
    tab.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(tab);
      let next = i;
      if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else return;
      e.preventDefault();
      tabs[next].focus();
      setInspectorTab(inspector, tabs[next]);
    });
  });
}

function wireAnatomySelection(listPanel) {
  const items = [...listPanel.querySelectorAll(".inspector-item")];
  if (!items.length) return;
  const activate = (btn) => {
    items.forEach((b) => b.classList.toggle("is-active", b === btn));
  };
  activate(items[0]);
  listPanel.addEventListener("click", (e) => {
    const btn = e.target.closest(".inspector-item");
    if (btn) activate(btn);
  });
}

function renderInspectorStates(panel, states) {
  if (!panel) return;
  if (!states?.length) {
    panel.innerHTML = "";
    return;
  }
  panel.innerHTML =
    '<div class="inspector-states-list" role="list">' +
    states
      .map(
        (s) =>
          `<div class="inspector-state-row" role="listitem">
        <p class="inspector-state-label">
          <span class="inspector-state-dot${s.person ? " is-person" : ""}" aria-hidden="true"></span>
          <span>${escapeHtml(s.label)}</span>
        </p>
        <p class="inspector-state-hint">${escapeHtml(s.hint || "")}</p>
      </div>`
      )
      .join("") +
    "</div>";
}

function wireCopyButtons(panel) {
  panel?.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = decodeURIComponent(btn.dataset.copyText || "");
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = prev;
        }, 1200);
      } catch {
        btn.textContent = "Copy failed";
      }
    });
  });
}

function renderInspectorCopy(panel, items) {
  if (!panel) return;
  if (!items?.length) {
    panel.innerHTML = "";
    return;
  }
  const show = 3;
  const visible = items.slice(0, show);
  const hidden = items.slice(show);
  const card = (c) =>
    `<div class="inspector-copy-card" data-copy-id="${escapeHtml(c.id)}">
      <p class="inspector-copy-text">${escapeHtml(c.text)}</p>
      <button type="button" class="inspector-copy-btn" data-copy-text="${encodeURIComponent(c.text)}">Copy</button>
    </div>`;
  panel.innerHTML = `<div class="inspector-copy-deck">${visible.map(card).join("")}${
    hidden.length
      ? `<details class="inspector-copy-more"><summary>Show all ${items.length}</summary>${hidden.map(card).join("")}</details>`
      : ""
  }</div>`;
  wireCopyButtons(panel);
}

function renderInspectorContrast(panel, contrast) {
  if (!panel) return;
  const doLines = contrast?.do || [];
  const dontLines = contrast?.dont || [];
  if (!doLines.length && !dontLines.length) {
    panel.innerHTML = "";
    return;
  }
  const block = (label, lines) => {
    if (!lines.length) return "";
    return `<section class="inspector-contrast-block">
      <h3 class="inspector-contrast-heading">${label}</h3>
      <ul class="inspector-contrast-list">${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
    </section>`;
  };
  panel.innerHTML = `<div class="inspector-contrast-stack">${block("Do", doLines)}${block("Don't", dontLines)}</div>`;
}

function applyDemoMeta(demoId, metaByDemo, inspector) {
  const meta = metaByDemo[demoId] || {};
  const anatomyPanel = inspector.querySelector("#panel-anatomy");
  const statesPanel = inspector.querySelector("#panel-states");
  const copyPanel = inspector.querySelector("#panel-copy");
  const contrastPanel = inspector.querySelector("#panel-contrast");

  if (meta.parts?.length) {
    renderPartList(anatomyPanel, meta.parts);
    wireAnatomySelection(anatomyPanel);
  } else if (anatomyPanel) {
    anatomyPanel.innerHTML = '<p class="pattern-more-note">No anatomy data for this demo yet.</p>';
  }

  renderInspectorStates(statesPanel, meta.states);
  renderInspectorCopy(copyPanel, meta.copy);
  renderInspectorContrast(contrastPanel, meta.contrast);

  const activeTab =
    inspector.querySelector('.inspector-tabs [role=tab][aria-selected="true"]') ||
    inspector.querySelector(".inspector-tabs [role=tab]");
  if (activeTab) setInspectorTab(inspector, activeTab);
}

function initPatternInspector() {
  const inspector = document.querySelector("[data-inspector]");
  if (!inspector) return;

  wireInspectorTabs(inspector);
  initExpanders(document);

  const metaByDemo = readJson("demo-meta");
  const demoCaptions = readJson("demo-captions");
  const captionEl = document.querySelector("[data-demo-caption]");
  const segmented = document.querySelector(".demo-segmented");
  const hosts = [...document.querySelectorAll("[data-stage-host]")];

  const selectDemo = (demoId) => {
    hosts.forEach((h) => {
      h.hidden = h.dataset.demoId !== demoId;
    });
    segmented?.querySelectorAll("[data-demo-tab]").forEach((tab) => {
      tab.setAttribute("aria-selected", tab.dataset.demoTab === demoId ? "true" : "false");
    });
    if (captionEl) {
      const cap = demoCaptions[demoId] || `Demo ${demoId.toUpperCase()}`;
      captionEl.textContent = `${cap} · Kettlewick`;
    }
    applyDemoMeta(demoId, metaByDemo, inspector);
  };

  const initial =
    hosts.find((h) => !h.hidden)?.dataset.demoId ||
    segmented?.querySelector('[aria-selected="true"]')?.dataset.demoTab ||
    hosts[0]?.dataset.demoId;

  if (initial) selectDemo(initial);

  segmented?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-demo-tab]");
    if (!tab) return;
    selectDemo(tab.dataset.demoTab);
  });
}

initPatternInspector();