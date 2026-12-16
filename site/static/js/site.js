const root = document.documentElement;

function setTheme(mode) {
  if (mode !== "light" && mode !== "dark") return;
  root.dataset.theme = mode;
  try {
    localStorage.setItem("ax-guide-theme", mode);
  } catch (_) {}
  const pressed = mode === "light";
  document.querySelectorAll(".theme-toggle-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(pressed));
    btn.querySelector(".icon-theme-dark")?.toggleAttribute("hidden", pressed);
    btn.querySelector(".icon-theme-light")?.toggleAttribute("hidden", !pressed);
  });
}

function initTheme() {
  document.querySelectorAll("#theme-toggle, #theme-toggle-footer").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      setTheme(next);
    });
  });
  const cur = root.dataset.theme === "light" ? "light" : "dark";
  setTheme(cur);
}

function initMobileNav() {
  const menu = document.getElementById("mobile-menu");
  const sheet = document.getElementById("mobile-sheet");
  const overlay = document.getElementById("mobile-overlay");
  if (!menu || !sheet) return;
  const close = () => {
    sheet.hidden = true;
    if (overlay) overlay.hidden = true;
    menu.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    sheet.hidden = false;
    if (overlay) overlay.hidden = false;
    menu.setAttribute("aria-expanded", "true");
  };
  menu.addEventListener("click", () => {
    if (sheet.hidden) open();
    else close();
  });
  overlay?.addEventListener("click", (e) => {
    e.preventDefault();
    close();
  });
  sheet.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
}

function initDemoTabs() {
  document.querySelectorAll(".ax-demo").forEach((demo) => {
    const id = demo.dataset.axDemo;
    const panels = demo.querySelectorAll(`[data-demo-panel="${id}"]`);
    demo.querySelectorAll(`[data-demo-tab="${id}"]`).forEach((tab) => {
      tab.addEventListener("click", () => {
        const state = tab.dataset.state;
        demo.querySelectorAll(`[data-demo-tab="${id}"]`).forEach((t) => {
          const on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.state !== state;
        });
        if (id === "d4") {
          demo.querySelectorAll("[data-ladder-rung]").forEach((node) => {
            node.classList.toggle("is-active", node.dataset.ladderRung === state);
          });
        }
      });
    });
  });
}

function initChecklist() {
  const dataEl = document.getElementById("checklist-data");
  const rootEl = document.getElementById("checklist-root");
  if (!dataEl || !rootEl) return;
  const data = JSON.parse(dataEl.textContent || "{}");
  const groups = data.groups || [];
  const answers = new Map();
  let total = 0;
  groups.forEach((g) => {
    total += (g.items || []).length;
  });

  const summary = document.querySelector("[data-checklist-summary]");
  const result = document.getElementById("checklist-result");
  const gaps = document.getElementById("checklist-gaps");

  function render() {
    rootEl.innerHTML = "";
    groups.forEach((group, gi) => {
      const section = document.createElement("section");
      section.className = "checklist-group";
      section.innerHTML = `<h2 class="checklist-group-title">${group.title}</h2>`;
      const list = document.createElement("ul");
      list.className = "checklist-items";
      (group.items || []).forEach((item, ii) => {
        const key = `${gi}-${ii}`;
        const li = document.createElement("li");
        li.className = "checklist-item";
        const id = `cl-${key}`;
        li.innerHTML = `<label for="${id}"><input type="checkbox" id="${id}" /> <span>${item.text}</span></label>`;
        const input = li.querySelector("input");
        input.checked = answers.get(key) === true;
        input.addEventListener("change", () => {
          answers.set(key, input.checked);
          updateSummary();
        });
        list.appendChild(li);
      });
      section.appendChild(list);
      rootEl.appendChild(section);
    });
    updateSummary();
  }

  function updateSummary() {
    let yes = 0;
    answers.forEach((v) => {
      if (v) yes += 1;
    });
    if (summary) summary.textContent = `${yes} of ${total} answered yes`;
    const noItems = [];
    groups.forEach((group, gi) => {
      (group.items || []).forEach((item, ii) => {
        const key = `${gi}-${ii}`;
        if (answers.has(key) && !answers.get(key)) noItems.push(item.text);
      });
    });
    if (gaps && result) {
      if (noItems.length) {
        result.hidden = false;
        gaps.innerHTML = noItems.map((t) => `<li>${t}</li>`).join("");
      } else {
        result.hidden = true;
        gaps.innerHTML = "";
      }
    }
  }

  document.getElementById("checklist-copy-md")?.addEventListener("click", () => {
    const lines = ["# AX Guidebook checklist gaps", ""];
    groups.forEach((group, gi) => {
      (group.items || []).forEach((item, ii) => {
        const key = `${gi}-${ii}`;
        if (answers.get(key) === false) lines.push(`- [ ] ${item.text}`);
      });
    });
    navigator.clipboard?.writeText(lines.join("\n"));
  });

  render();
}

function initShareLinks() {
  document.querySelectorAll(".share-link").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const url = btn.dataset.shareUrl || window.location.href;
      const text = btn.dataset.shareText || "";
      const payload = text ? `${text}\n${url}` : url;
      try {
        if (navigator.share) {
          await navigator.share({ title: "AX Guidebook", text, url });
        } else {
          await navigator.clipboard.writeText(payload);
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = "Copy link";
          }, 2000);
        }
      } catch (_) {
        /* ignore */
      }
    });
  });
}

function initLandingCreative() {
  const scrubber = document.querySelector("[data-day-scrubber]");
  const range = document.getElementById("ana-day-range");
  const tape = document.querySelector("[data-moment-tape]");
  if (!scrubber || !range || !tape) return;

  const cards = [...tape.querySelectorAll("[data-moment-index]")];
  const label = scrubber.querySelector("[data-day-scrub-label]");
  if (!cards.length) return;

  const setActive = (index) => {
    const i = Math.max(0, Math.min(index, cards.length - 1));
    range.value = String(i);
    cards.forEach((card, n) => card.classList.toggle("is-active", n === i));
    const card = cards[i];
    if (label && card) label.textContent = card.dataset.momentLabel || card.querySelector(".index-moment-title")?.textContent || "";
    const w = card?.offsetWidth ?? 0;
    const left = card ? card.offsetLeft - tape.clientWidth / 2 + w / 2 : 0;
    tape.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  range.addEventListener("input", () => setActive(Number(range.value)));

  tape.addEventListener(
    "scroll",
    () => {
      const mid = tape.scrollLeft + tape.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((card, n) => {
        const center = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = n;
        }
      });
      if (Number(range.value) !== best) {
        cards.forEach((card, n) => card.classList.toggle("is-active", n === best));
        range.value = String(best);
        const card = cards[best];
        if (label && card) label.textContent = card.dataset.momentLabel || "";
      }
    },
    { passive: true }
  );
}

function initExpanders(root = document) {
  const details = [...root.querySelectorAll("details.ax-expander")];
  if (!details.length) return;
  const params = new URLSearchParams(location.search);
  const fullKey = "ax-fulltext";
  const full = params.get("full") === "1" || localStorage.getItem(fullKey) === "1";
  if (full) details.forEach((d) => { d.open = true; });
  const expandAll = document.querySelector("[data-expand-all]");
  expandAll?.addEventListener("click", () => {
    const anyClosed = details.some((d) => !d.open);
    details.forEach((d) => { d.open = anyClosed; });
    try {
      localStorage.setItem(fullKey, anyClosed ? "1" : "0");
    } catch (_) {}
  });
}

initTheme();
initMobileNav();
initDemoTabs();
initChecklist();
initShareLinks();
initLandingCreative();
initExpanders();