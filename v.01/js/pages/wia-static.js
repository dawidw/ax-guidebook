function readJson(id) {
  const el = document.getElementById(id);
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

function initFourChanges() {
  const data = readJson("what-is-ax-data");
  const changes = data.fourChanges || [];
  const tablist = document.querySelector(".wia-change-tabs");
  const bodyEl = document.querySelector("[data-wia-change-body]");
  const moreEl = document.querySelector("[data-wia-change-more]");
  const readMoreEl = document.querySelector("[data-wia-change-readmore]");
  const shot = document.querySelector(".wia-four-changes-shot");
  if (!tablist || !bodyEl || !changes.length) return;

  const selectTab = (index) => {
    const c = changes[index];
    tablist.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-selected", i === index ? "true" : "false");
    });
    bodyEl.textContent = c.body || "";
    if (c.readMore && moreEl && readMoreEl) {
      readMoreEl.textContent = c.readMore;
      moreEl.hidden = false;
    } else if (moreEl) {
      moreEl.hidden = true;
    }
    if (shot) shot.hidden = false;
  };

  tablist.innerHTML = "";
  changes.forEach((c, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.textContent = c.title || "";
    btn.addEventListener("click", () => selectTab(i));
    tablist.appendChild(btn);
  });

  selectTab(0);
}

initFourChanges();