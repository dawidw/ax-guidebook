# AX Guidebook

Static landing site for an independent guide to agentic experience (AX) in design systems, by Dawid Wozniak.

## Run locally

```bash
python3 -m http.server 8080
```

Open http://localhost:8080

No build step. Plain HTML, CSS, and ES modules.

## Deploy

Upload the repo root (or point any static host at it). Works on GitHub Pages, Cloudflare Pages, Netlify, S3, and similar hosts.

## Session replay

Scroll drives the timeline at the bottom of the page. At the approval ladder section, scrolling pauses on **Waiting for you** until you press **Space** (Approve) or **Esc** (Stop). Respects `prefers-reduced-motion`.

## Accent color

Set `--accent` in `css/main.css` (default transparent). Try X blue `#1D9BF0` on the waiting step when you are ready.