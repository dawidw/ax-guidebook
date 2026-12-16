#!/usr/bin/env node
/**
 * Verify internal hrefs in built HTML resolve to files under site root.
 * Usage: node scripts/verify_internal_links.mjs /ax-guidebook _site
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [basePathArg, siteRootArg] = process.argv.slice(2);
if (!basePathArg || !siteRootArg) {
  console.error("Usage: node verify_internal_links.mjs <base-path> <site-root>");
  process.exit(1);
}

const basePath = basePathArg.endsWith("/") ? basePathArg : `${basePathArg}/`;
const siteRoot = path.resolve(siteRootArg);

function walkHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(p, out);
    else if (ent.name.endsWith(".html")) out.push(p);
  }
  return out;
}

function resolveHref(href) {
  if (
    !href ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("javascript:") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("data:")
  ) {
    return null;
  }
  let p = href.split("#")[0].split("?")[0];
  if (p.startsWith(basePath)) p = p.slice(basePath.length);
  p = p.replace(/^\//, "");
  if (!p) return path.join(siteRoot, "index.html");
  if (p.endsWith("/")) return path.join(siteRoot, p, "index.html");
  const direct = path.join(siteRoot, p);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) {
    return path.join(direct, "index.html");
  }
  return path.join(siteRoot, p, "index.html");
}

const hrefRe = /href=["']([^"']+)["']/gi;
const failures = [];
let checked = 0;

for (const file of walkHtml(siteRoot)) {
  const html = fs.readFileSync(file, "utf8");
  let m;
  while ((m = hrefRe.exec(html))) {
    const target = resolveHref(m[1]);
    if (!target) continue;
    checked += 1;
    if (!fs.existsSync(target)) {
      failures.push({ from: path.relative(siteRoot, file), href: m[1], expected: target });
    }
  }
}

if (failures.length) {
  console.error(`Internal link failures: ${failures.length}`);
  for (const f of failures.slice(0, 40)) {
    console.error(f);
  }
  process.exit(1);
}
console.log(`ok internal links (${checked} hrefs checked)`);