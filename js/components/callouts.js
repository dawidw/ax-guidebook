/** Anatomy pins: overlay on stage + list sync in the inspector panel. */

function firstSentence(text, maxWords = 14) {
  if (!text) return "";
  const flat = text.replace(/\s+/g, " ").trim();
  const m = flat.match(/^(.+?[.!?])(\s|$)/);
  const sentence = m ? m[1] : flat;
  const words = sentence.split(/\s+/);
  if (words.length <= maxWords) return sentence;
  return `${words.slice(0, maxWords).join(" ")}…`;
}

export function renderPartList(panel, parts) {
  if (!panel || !parts?.length) return;
  panel.innerHTML = parts
    .map(
      (p, i) => `
    <button type="button" class="inspector-item" data-part-id="${p.id}" data-part-index="${i + 1}">
      <span class="pin-num" aria-hidden="true">${i + 1}</span>
      <span class="inspector-item-text">
        <span class="inspector-term">${p.label}</span>
        <span class="inspector-sentence">${firstSentence(p.hint)}</span>
      </span>
    </button>`
    )
    .join("");
}

export function initCallouts({ stage, overlay, listPanel, parts }) {
  if (!stage || !overlay || !listPanel || !parts?.length) return () => {};

  let activeId = null;
  let ro = null;
  let mo = null;
  let measureRaf = 0;
  let mutating = false;

  const clearDims = () => {
    stage.querySelectorAll("[data-part]").forEach((el) => el.classList.remove("is-dimmed", "is-pin-active"));
  };

  const applyHighlight = (id) => {
    activeId = id;
    mutating = true;
    clearDims();
    listPanel.querySelectorAll(".inspector-item").forEach((btn) => {
      const on = btn.dataset.partId === id;
      btn.classList.toggle("is-active", on);
    });
    overlay.querySelectorAll(".stage-pin").forEach((pin) => {
      pin.classList.toggle("is-active", pin.dataset.partId === id);
    });
    stage.querySelectorAll("[data-part]").forEach((el) => {
      const on = el.dataset.part === id;
      el.classList.toggle("is-pin-active", on);
      el.classList.toggle("is-dimmed", Boolean(id && !on));
    });
    mutating = false;
  };

  const placePins = () => {
    overlay.innerHTML = "";
    const shell = overlay.parentElement;
    const shellRect = shell?.getBoundingClientRect();
    if (!shellRect) return;
    const pinSize = 20;
    parts.forEach((p, i) => {
      const target = stage.querySelector(`[data-part="${p.id}"]`);
      if (!target) return;
      const r = target.getBoundingClientRect();
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "stage-pin";
      pin.dataset.partId = p.id;
      pin.setAttribute("aria-label", `Part ${i + 1} of ${parts.length}: ${p.label}`);
      pin.textContent = String(i + 1);
      const top = Math.min(
        shellRect.height - pinSize - 4,
        Math.max(4, r.top - shellRect.top + Math.max(0, (r.height - pinSize) / 2))
      );
      const left = Math.max(
        4,
        Math.min(shellRect.width - pinSize - 4, r.left - shellRect.left - pinSize - 6)
      );
      pin.style.left = `${left}px`;
      pin.style.top = `${top}px`;
      overlay.appendChild(pin);
    });
  };

  const scheduleMeasure = () => {
    if (measureRaf) return;
    measureRaf = requestAnimationFrame(() => {
      measureRaf = 0;
      if (mutating) return;
      placePins();
      if (activeId) applyHighlight(activeId);
    });
  };

  const highlight = (id) => {
    applyHighlight(id);
    scheduleMeasure();
  };

  const onListClick = (e) => {
    const btn = e.target.closest(".inspector-item");
    if (!btn) return;
    highlight(btn.dataset.partId);
  };

  const onPinClick = (e) => {
    const pin = e.target.closest(".stage-pin");
    if (!pin) return;
    highlight(pin.dataset.partId);
  };

  const onListEnter = (e) => {
    const btn = e.target.closest(".inspector-item");
    if (btn) highlight(btn.dataset.partId);
  };

  const onPinEnter = (e) => {
    const pin = e.target.closest(".stage-pin");
    if (pin) highlight(pin.dataset.partId);
  };

  listPanel.addEventListener("click", onListClick);
  listPanel.addEventListener("mouseover", onListEnter);
  overlay.addEventListener("click", onPinClick);
  overlay.addEventListener("mouseover", onPinEnter);

  ro = new ResizeObserver(scheduleMeasure);
  ro.observe(stage);
  const wrap = stage.closest(".kw-stage-wrap");
  if (wrap) ro.observe(wrap);
  const canvas = stage.querySelector(".kw-app-canvas");
  if (canvas) ro.observe(canvas);
  mo = new MutationObserver(() => {
    if (mutating) return;
    scheduleMeasure();
  });
  mo.observe(stage, { childList: true, subtree: true });

  scheduleMeasure();
  if (parts[0]) highlight(parts[0].id);

  return () => {
    listPanel.removeEventListener("click", onListClick);
    listPanel.removeEventListener("mouseover", onListEnter);
    overlay.removeEventListener("click", onPinClick);
    overlay.removeEventListener("mouseover", onPinEnter);
    ro?.disconnect();
    mo?.disconnect();
    if (measureRaf) cancelAnimationFrame(measureRaf);
    overlay.innerHTML = "";
    clearDims();
  };
}