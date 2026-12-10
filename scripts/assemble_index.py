#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BODY = ROOT / "guide-body.html"
OUT = ROOT / "index.html"

TEMPLATE_HEAD = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Your agent can act. Can your interface keep up? · AX Guidebook</title>
    <meta
      name="description"
      content="A practical guide to designing agentic experience: delegating, planning, waiting, approving, reviewing, undoing. Patterns, states, copy and a pre-ship checklist, written by a designer for designers."
    />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Your agent can act. Can your interface keep up?" />
    <meta
      property="og:description"
      content="A practical guide to designing agentic experience: delegating, planning, waiting, approving, reviewing, undoing. Patterns, states, copy and a pre-ship checklist, written by a designer for designers."
    />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="Your agent can act. Can your interface keep up?" />
    <meta
      name="twitter:description"
      content="A practical guide to designing agentic experience: delegating, planning, waiting, approving, reviewing, undoing. Patterns, states, copy and a pre-ship checklist, written by a designer for designers."
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="css/main.css" />
    <link rel="stylesheet" href="css/kettlewick.css" />
    <script>
      (function () {
        try {
          var t = localStorage.getItem("ax-guide-theme");
          if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
        } catch (e) {}
      })();
    </script>
  </head>
  <body>
    <div class="read-progress" id="read-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Reading progress"></div>
    <header class="site-header">
      <div class="site-brand">
        <a href="#hero"><b>AX Guidebook</b></a>
        <span class="site-tag">Guide</span>
      </div>
      <div class="site-actions">
        <button type="button" class="btn-icon" id="toc-toggle" aria-expanded="false" aria-controls="site-toc">Contents</button>
        <button type="button" class="btn-icon" id="theme-toggle" aria-pressed="false">Theme</button>
      </div>
    </header>

    <div class="layout">
      <nav class="site-toc" id="site-toc" aria-label="Table of contents">
        <p class="toc-title">On this page</p>
        <ol id="toc-list"></ol>
      </nav>

      <main class="guide-main" id="main">
        <section class="hero chapter" id="hero">
          <div class="hero-copy">
            <p class="chapter-label">The AX Guidebook</p>
            <h1 id="hero-title"></h1>
            <p class="hero-sub" id="hero-sub"></p>
            <p class="hero-byline">
              By Dawid Woźniak, Product Designer, AI design.
              <a href="https://dawidw.pl" rel="noopener noreferrer">dawidw.pl</a>
              ·
              <a href="https://x.com/dawidwu" rel="noopener noreferrer">@dawidwu on X</a>
            </p>
            <p class="hero-lead">
              How to design agentic experience: the part of the product where an AI agent plans, acts, waits for you and hands work back.
            </p>
            <div class="hero-ctas">
              <a class="btn primary" id="hero-primary" href="#principles"></a>
              <a class="btn" id="hero-secondary" href="#checklist"></a>
            </div>
          </div>
          <div class="hero-visual">
            <div class="illus-slot" data-illus-slot="hero" aria-busy="true"></div>
          </div>
        </section>
"""

TABLE_SLOT = """
        <h3 class="market-table-heading">17 systems at a glance</h3>
        <p class="market-table-note">Compact view of the comparison from the guide. Full narrative stays in the sections above.</p>
        <div class="filters filters-compact" role="toolbar" aria-label="Filter systems table">
          <button type="button" class="filter-btn" data-filter="all" aria-pressed="true">All</button>
          <button type="button" class="filter-btn" data-filter="deep" aria-pressed="false">Deep agent patterns</button>
          <button type="button" class="filter-btn" data-filter="docs" aria-pressed="false">Agent docs</button>
        </div>
        <div class="table-wrap systems-desktop">
          <table class="systems" id="systems-table">
            <thead>
              <tr>
                <th scope="col">System</th>
                <th scope="col">Owner</th>
                <th scope="col">Agent patterns</th>
                <th scope="col">AI components</th>
                <th scope="col">Docs for coding agents</th>
              </tr>
            </thead>
            <tbody id="systems-body"></tbody>
          </table>
        </div>
"""

TEMPLATE_TAIL = """
      </main>
    </div>

    <footer class="site-footer">
      <p>AX Guidebook · Independent guide by Dawid Woźniak · Working definition of AX, not an official standard.</p>
    </footer>

    <script type="module" src="js/main.js"></script>
  </body>
</html>
"""

def clean_body(text: str) -> str:
    text = text.replace("<p>---</p>", "")
    # Remove bogus trailing </article> run from generator
    while text.rstrip().endswith("</article>"):
        idx = text.rfind("<article")
        if idx == -1:
            break
        # only strip if more articles closed than opened
        opens = text.count("<article")
        closes = text.count("</article>")
        if closes <= opens:
            break
        text = text.rstrip()[: text.rstrip().rfind("</article>")].rstrip() + "\n"
        if text.count("<article") >= text.count("</article>"):
            break
    # Fix sources: wrap as chapter section
    text = text.replace(
        '<div class="subsection" id="sources">\n<h3>Sources</h3>',
        '</section>\n<section class="chapter" id="sources">\n<p class="chapter-label">Sources</p>\n<h2 id="sources-heading">Sources</h2>',
    )
    # Insert compare table before Full list checked
    text = text.replace(
        '<div class="subsection" id="market-list">',
        TABLE_SLOT + '\n        <div class="subsection" id="market-list">',
    )
    return text


def main() -> None:
    body = clean_body(BODY.read_text(encoding="utf-8"))
    # Fix typo in TABLE_SLOT - used motion instead of div - fix in template
    html = TEMPLATE_HEAD + "\n" + body + TEMPLATE_TAIL
    OUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()