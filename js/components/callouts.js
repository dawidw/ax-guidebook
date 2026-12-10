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
        ${p.hint && p.hint.length > firstSentence(p.hint).length ? '<span class="inspector-more">Read more</span>' : ""}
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

  const clearDims = () => {
    stage.querySelectorAll("[data-part]").forEach((el) => el.classList.remove("is-dimmed", "is-pin-active"));
  };

  const placePins = () => {
    overlay.innerHTML = "";
    const stageRect = stage.getBoundingClientRect();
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
      pin.style.left = `${r.left - stageRect.left + r.width / 2 - 11}px`;
      pin.style.top = `${r.top - stageRect.top + 8}px`;
      overlay.appendChild(pin);
    });
  };

  const highlight = (id) => {
    activeId = id;
    clearDims();
    listPanel.querySelectorAll(".inspector-item").forEach((btn) => {
      const on = btn.dataset.partId === id;
      btn.classList.toggle("is-active", on);
      if (on) btn.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    overlay.querySelectorAll(".stage-pin").forEach((pin) => {
      pin.classList.toggle("is-active", pin.dataset.partId === id);
    });
    stage.querySelectorAll("[data-part]").forEach((el) => {
      const on = el.dataset.part === id;
      el.classList.toggle("is-pin-active", on);
      el.classList.toggle("is-dimmed", id && !on);
    });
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

  const onKey = (e) => {
    if (!["ArrowUp", "ArrowDown", "Escape"].includes(e.key)) return;
  };

  listPanel.addEventListener("click", onListClick);
  overlay.addEventListener("click", onPinClick);

  const remeasure = () => {
    placePins();
    if (activeId) highlight(activeId);
  };

  ro = new ResizeObserver(remeasure);
  ro.observe(stage);
  mo = new MutationObserver(remeasure);
  mo.observe(stage, { childList: true, subtree: true, attributes: true });

  remeasure();

  return () => {
    listPanel.removeEventListener("click", onListClick);
    overlay.removeEventListener("click", onPinClick);
    ro?.disconnect();
    mo?.disconnect();
    overlay.innerHTML = "";
    clearDims();
  };
}