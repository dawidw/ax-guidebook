const MINI = {
  "show-who-acted": {
    without: `<p class="kw-muted">Updated</p>`,
    with: `<p>Edited by <strong>Docs agent</strong>, on behalf of Ana Kim · <a href="#">View session</a></p>`,
  },
  "agents-never-pass-as-people": {
    without: `<div class="kw-row">${avatar("round")} AI teammate</div>`,
    with: `<div class="kw-row">${avatar("hex")} Research agent</div>`,
  },
  "match-friction-to-risk": {
    without: `<div class="kw-card"><p>Allow this?</p><button class="kw-btn">OK</button></div>`,
    with: `<p class="kw-muted">Four rungs from silent trace to typed confirmation.</p>`,
  },
  "never-make-people-babysit": {
    without: `<ul><li>Notification</li><li>Notification</li><li>Notification</li></ul>`,
    with: `<p class="kw-status">Working · Step 2 of 4</p>`,
  },
  "show-the-work": {
    without: `<p>Done</p>`,
    with: `<details open><summary>Trace</summary><ol><li>Read history</li><li>Draft email</li></ol></details>`,
  },
  "delegation-is-not-the-end-of-control": {
    without: `<p class="kw-muted">Working...</p>`,
    with: `<div class="kw-row"><button class="kw-btn">Pause</button><button class="kw-btn">Add instruction</button><button class="kw-btn">Stop</button></div>`,
  },
  "every-action-has-a-way-back": {
    without: `<p>Email sent ✓</p>`,
    with: `<p>Can't be unsent · <button class="kw-btn">Revert run</button></p>`,
  },
  "one-name-per-state": {
    without: `<div class="kw-row" style="gap:8px;flex-wrap:wrap"><span class="kw-chip">Working</span><span class="kw-chip">In progress</span><span class="kw-chip">Almost done</span></div>`,
    with: `<div class="kw-row" style="gap:8px;flex-wrap:wrap"><span class="kw-chip">Needs input</span><span class="kw-chip">Needs input</span><span class="kw-chip">Needs input</span></div>`,
  },
};

function avatar(kind) {
  return kind === "hex"
    ? '<span class="kw-agent-mark" aria-hidden="true">⬡</span>'
    : '<span class="kw-avatar kw-avatar-person" aria-hidden="true"></span>';
}

export function initPrincipleDeck(rail, detail, items, basePath) {
  let active = items[0]?.id;
  const render = () => {
    const item = items.find((p) => p.id === active) || items[0];
    rail.innerHTML = items
      .map(
        (p) =>
          `<button type="button" class="principle-row${p.id === active ? " is-active" : ""}" data-id="${p.id}"><span class="pattern-num">${p.number || ""}</span> ${p.title}</button>`
      )
      .join("");
    const mini = MINI[item.id] || { without: "", with: "" };
    detail.innerHTML = `
      <motion.div class="principle-mini-ui v2-card" data-ui-stage>
        <motion.div class="v2-segmented principle-toggle" role="tablist">
          <button type="button" role="tab" data-mode="without" aria-selected="true">Without the rule</button>
          <button type="button" role="tab" data-mode="with" aria-selected="false">With the rule</button>
        </motion.div>
        <motion.div class="principle-mini-stage kw-stage-wrap is-page-stage"><motion.div class="kw-stage principle-mini-kw" data-stage>${mini.without}</motion.div></motion.div>
        <p class="label proposal">Proposed mini UI only</p>
      </motion.div>
      <p class="principle-with-line">${item.with || item.withText || ""}</p>
      <a class="link-arrow" href="${basePath}patterns/${item.pattern || "delegating-a-task"}/">See the full pattern →</a>`.replace(
      /motion\./g,
      ""
    );
    const stage = detail.querySelector("[data-stage]");
    detail.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        detail.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-selected", "false"));
        btn.setAttribute("aria-selected", "true");
        const mode = btn.dataset.mode;
        stage.innerHTML = mode === "with" ? mini.with : mini.without;
      });
    });
  };
  rail.addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]");
    if (!b) return;
    active = b.dataset.id;
    location.hash = active;
    render();
  });
  if (location.hash) {
    const id = location.hash.slice(1);
    if (items.some((p) => p.id === id)) active = id;
  }
  render();
}