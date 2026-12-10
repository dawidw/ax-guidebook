import { readFileSync } from "fs";
import { load } from "cheerio";

function words(text) {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;
}

const guide = readFileSync("content/guide.md", "utf8");
const guideWords = guide.replace(/[#*_\[\]`>-]/g, " ").split(/\s+/).filter(Boolean).length;

const fullPath = process.argv[2] || "_site/full/index.html";
const html = readFileSync(fullPath, "utf8");
const $ = load(html);
const mainWords = words($(".guide-body-full, .guide-body, .guide-main").text() || $("main").text());

console.log(JSON.stringify({ guideMdWords: guideWords, fullHtmlMainWords: mainWords, delta: guideWords - mainWords }, null, 2));