// Regenerates lib/chapterThemes.json: for each chapter, how many verses match each life theme.
// Run after changing verse themes:  node --experimental-strip-types scripts/tag-themes/chapter-themes.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { LIFE_THEMES, matchesTheme } from "../../lib/themes.ts";

const out = {};
for (let c = 1; c <= 18; c++) {
  const verses = JSON.parse(readFileSync(new URL(`../../data/verses/${String(c).padStart(2, "0")}.json`, import.meta.url), "utf8"));
  out[c] = {};
  for (const t of LIFE_THEMES) {
    const n = verses.filter((v) => matchesTheme(v.themes, t)).length;
    if (n) out[c][t.id] = n;
  }
}
writeFileSync(new URL("../../lib/chapterThemes.json", import.meta.url), JSON.stringify(out) + "\n");
console.log("wrote lib/chapterThemes.json");
