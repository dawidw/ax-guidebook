/** Full guide: TOC + pattern head wrappers (no legacy demo registry). */

export function wrapPatternHeads() {
  document.querySelectorAll("article.pattern").forEach((article) => {
    if (article.querySelector(".pattern-full-head")) return;
    const title = article.querySelector(".pattern-title");
    if (!title) return;
    const opening = article.querySelector(".pattern-opening");
    const head = document.createElement("div");
    head.className = "pattern-full-head";
    const copy = document.createElement("div");
    copy.className = "pattern-full-head-copy";
    copy.appendChild(title);
    if (opening) copy.appendChild(opening);
    const cover = document.createElement("div");
    cover.className = "pattern-full-cover";
    head.append(copy, cover);
    article.prepend(head);
  });
}

function buildFullToc() {
  const list = document.querySelector("[data-full-toc]");
  const content = document.getElementById("full-guide-content");
  if (!list || !content) return;

  const items = [];
  content.querySelectorAll("section.chapter").forEach((section) => {
    const h2 = section.querySelector(":scope > h2");
    if (h2) items.push({ id: section.id, label: h2.textContent.trim(), depth: 0 });
    section.querySelectorAll(":scope > article.pattern").forEach((art) => {
      const t = art.querySelector(".pattern-title");
      if (t) {
        items.push({
          id: art.id,
          label: t.textContent.replace(/\s+/g, " ").trim(),
          depth: 1,
        });
      }
    });
  });

  list.innerHTML = items
    .map(
      (it) =>
        `<li class="full-toc-depth-${it.depth}"><a href="#${it.id}" data-toc-href="${it.id}">${it.label}</a></li>`
    )
    .join("");

  const links = [...list.querySelectorAll("a[data-toc-href]")];
  const headings = items.map((it) => document.getElementById(it.id)).filter(Boolean);
  if (!headings.length || !("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(
    (entries) => {
      const top = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!top) return;
      const id = top.target.id;
      links.forEach((a) =>
        a.setAttribute("aria-current", a.dataset.tocHref === id ? "true" : "false")
      );
    },
    { rootMargin: "-15% 0px -70% 0px", threshold: [0, 0.2, 0.4] }
  );
  headings.forEach((h) => io.observe(h));
}

export function initFullGuide() {
  if (!document.body.classList.contains("site-full-guide")) return;
  wrapPatternHeads();
  buildFullToc();
}