/** Copy tab: example strings with copy buttons and demo highlights. */

export function renderCopyList(panel, copyItems, { show = 3 } = {}) {
  if (!panel) return;
  const items = copyItems || [];
  const visible = items.slice(0, show);
  const hidden = items.slice(show);
  panel.innerHTML = `
    <div class="copy-deck" data-copy-deck>
      ${visible
        .map(
          (c) => `
        <div class="copy-deck-row" data-copy-id="${c.id}">
          <p class="copy-deck-bubble">${c.text}</p>
          <button type="button" class="kw-btn kw-btn-ghost copy-deck-copy" data-copy-text="${encodeURIComponent(c.text)}">Copy</button>
        </div>`
        )
        .join("")}
      ${
        hidden.length
          ? `<details class="copy-deck-more"><summary>Show all ${items.length}</summary>${hidden
              .map(
                (c) => `
            <div class="copy-deck-row" data-copy-id="${c.id}">
              <p class="copy-deck-bubble">${c.text}</p>
              <button type="button" class="kw-btn kw-btn-ghost copy-deck-copy" data-copy-text="${encodeURIComponent(c.text)}">Copy</button>
            </div>`
              )
              .join("")}</details>`
          : ""
      }
    </div>`;
}

export function initCopyDeck({ panel, stage }) {
  const root = panel?.querySelector("[data-copy-deck]");
  if (!root) return () => {};

  let activeId = null;

  const highlight = (id) => {
    activeId = id;
    stage?.querySelectorAll("[data-copy]").forEach((el) => {
      el.classList.toggle("is-copy-active", el.dataset.copy === id);
    });
    root.querySelectorAll(".copy-deck-row").forEach((row) => {
      row.classList.toggle("is-active", row.dataset.copyId === id);
    });
  };

  root.addEventListener("click", async (e) => {
    const copyBtn = e.target.closest(".copy-deck-copy");
    if (copyBtn) {
      const text = decodeURIComponent(copyBtn.dataset.copyText || "");
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "Copied";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1200);
      } catch {
        copyBtn.textContent = "Copy failed";
      }
      return;
    }
    const row = e.target.closest(".copy-deck-row");
    if (row) highlight(row.dataset.copyId);
  });

  root.addEventListener("mouseover", (e) => {
    const row = e.target.closest(".copy-deck-row");
    if (row) highlight(row.dataset.copyId);
  });

  root.addEventListener("mouseleave", () => {
    if (activeId) highlight(activeId);
  });

  return () => {
    stage?.querySelectorAll("[data-copy]").forEach((el) => el.classList.remove("is-copy-active"));
  };
}