// Generates PNG icons + iOS splash screens from public/icons/icon.svg. Run: node scripts/pwa/generate.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const svg = readFileSync("public/icons/icon.svg", "utf8");
const inner = svg.replace(/<rect[^>]*\/>/, ""); // drop the square bg, we draw our own
const BG = "#0b1026";
const art = (size, scale) => {
  const pad = (size * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${BG}"/>
  <g transform="translate(${pad} ${pad}) scale(${(size * scale) / 512})">${inner.replace(/<\/?svg[^>]*>/g, "")}</g></svg>`;
};
const icons = [
  ["public/icons/icon-192.png", 192, 1],
  ["public/icons/icon-512.png", 512, 1],
  ["public/icons/maskable-512.png", 512, 0.62], // content inside the 80% safe zone
  ["public/icons/apple-touch-icon.png", 180, 0.9],
];
const splashes = [
  [1290, 2796, 430, 932, 3], [1179, 2556, 393, 852, 3], [1284, 2778, 428, 926, 3], [1170, 2532, 390, 844, 3],
  [1125, 2436, 375, 812, 3], [1242, 2688, 414, 896, 3], [828, 1792, 414, 896, 2], [750, 1334, 375, 667, 2],
  [1536, 2048, 768, 1024, 2], [1668, 2388, 834, 1194, 2], [2048, 2732, 1024, 1366, 2],
];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [path, size, scale] of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0">${art(size, scale)}</body>`);
  await page.screenshot({ path });
}
mkdirSync("public/splash", { recursive: true });
const list = [];
for (const [w, h, dw, dh, r] of splashes) {
  await page.setViewportSize({ width: w, height: h });
  const s = Math.round(w * 0.3);
  await page.setContent(`<body style="margin:0;width:${w}px;height:${h}px;display:grid;place-items:center;
    background:radial-gradient(${w}px ${h * 0.6}px at 15% -10%,rgba(13,148,136,.35),transparent 60%),radial-gradient(${w}px ${h * 0.6}px at 100% 10%,rgba(245,158,11,.22),transparent 60%),linear-gradient(180deg,#0b1026,#1b1646)">
    <div style="display:flex;flex-direction:column;align-items:center;gap:${w * 0.04}px;margin-top:-${h * 0.04}px">
      <div style="width:${s}px;height:${s}px;border-radius:${s * 0.22}px;overflow:hidden">${art(s, 1)}</div>
      <div style="font:600 ${w * 0.085}px Georgia,serif;background:linear-gradient(120deg,#fbbf24,#f59e0b 50%,#2dd4bf);-webkit-background-clip:text;color:transparent">MySarthi</div>
      <div style="font:${w * 0.05}px 'Noto Sans Devanagari',sans-serif;color:rgba(253,248,236,.7)">गीता</div>
    </div></body>`);
  const name = `public/splash/${w}x${h}.png`;
  await page.screenshot({ path: name });
  list.push({ url: `/splash/${w}x${h}.png`, media: `(device-width: ${dw}px) and (device-height: ${dh}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)` });
}
writeFileSync("lib/splash.json", JSON.stringify(list, null, 2) + "\n");
await browser.close();
