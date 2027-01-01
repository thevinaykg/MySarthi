import type { Verse } from "@/types/verse";

/**
 * Renders a verse as a 1080x1350 PNG quote card (fits Instagram feed / WhatsApp) with the Canvas API.
 * Canvas text goes through the browser's own shaping engine, so Devanagari conjuncts and matras render
 * correctly with whatever Devanagari system font the device has; no font files are bundled.
 */
const W = 1080;
const H = 1350;
const PAD = 90;
const DEVA = '"Noto Sans Devanagari Variable", "Noto Sans Devanagari", "Noto Serif Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", "Mangal", sans-serif';
const SERIF = '"Instrument Serif", ui-serif, "New York", Georgia, "Noto Serif", serif';

export type CardLang = "en" | "hi";

type Ctx = CanvasRenderingContext2D;

/** Greedy word wrap using measured widths (splits on spaces; Devanagari words are never broken). */
function wrap(ctx: Ctx, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        out.push(line);
        line = word;
      } else line = test;
    }
    if (line) out.push(line);
  }
  return out;
}

/** Largest font size (from `max` down to `min`) at which the wrapped text fits in `maxHeight`. */
function fit(ctx: Ctx, text: string, family: string, weight: string, max: number, min: number, lh: number, maxWidth: number, maxHeight: number) {
  for (let size = max; size >= min; size -= 2) {
    ctx.font = `${weight} ${size}px ${family}`;
    const lines = wrap(ctx, text, maxWidth);
    if (lines.length * size * lh <= maxHeight) return { size, lines };
  }
  ctx.font = `${weight} ${min}px ${family}`;
  const lines = wrap(ctx, text, maxWidth);
  const maxLines = Math.max(1, Math.floor(maxHeight / (min * lh)));
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
  }
  return { size: min, lines };
}

function drawLines(ctx: Ctx, lines: string[], x: number, y: number, size: number, lh: number) {
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lh));
  return y + lines.length * size * lh;
}

export async function renderVerseCard(verse: Verse, lang: CardLang): Promise<Blob> {
  // Make sure any system/web fonts are resolved before measuring.
  if (document.fonts?.load) {
    await Promise.allSettled([
      document.fonts.load('400 40px "Instrument Serif"', verse.english),
      document.fonts.load('500 40px "Noto Sans Devanagari Variable"', verse.sanskrit + verse.hindi),
    ]);
  }
  if (document.fonts?.ready) await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";

  // Background: midnight slate with a quiet teal and lotus glow, like a feather at twilight.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0f172a");
  bg.addColorStop(1, "#131b2e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  for (const [cx, cy, r, color] of [
    [160, 120, 720, "rgba(43,138,126,0.22)"],
    [W - 80, H - 140, 640, "rgba(201,140,155,0.12)"],
    [W - 120, 260, 420, "rgba(233,168,76,0.08)"],
  ] as const) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Frosted panel.
  const px = 48, py = 48, pw = W - 96, ph = H - 96;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 56);
  ctx.fillStyle = "rgba(255,255,255,0.045)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(94,234,212,0.14)";
  ctx.stroke();

  const cx = W / 2;
  const textW = W - PAD * 2 - 40;

  // Header label.
  ctx.fillStyle = "#e9a84c";
  ctx.font = `400 46px ${SERIF}`;
  ctx.fillText(`Bhagavad Gita · ${verse.chapter}.${verse.verse}`, cx, 156);

  // Divider.
  ctx.fillStyle = "rgba(233,168,76,0.55)";
  ctx.fillRect(cx - 40, 188, 80, 2);

  // Sanskrit.
  ctx.fillStyle = "#f6ebd4";
  const sa = fit(ctx, verse.sanskrit, DEVA, "500", 54, 30, 1.6, textW, 470);
  // Lay the Sanskrit + translation block out first so it can be centred between header and footer.
  const hi = lang === "hi";
  const body = hi ? verse.hindi : verse.english;
  const saH = sa.lines.length * sa.size * 1.6;
  const bodyMaxH = 1000 - saH - 90;
  const tr = hi ? fit(ctx, body, DEVA, "400", 40, 24, 1.55, textW, bodyMaxH) : fit(ctx, body, SERIF, "400", 42, 24, 1.5, textW, bodyMaxH);
  const trLh = hi ? 1.55 : 1.5;
  const blockH = saH + 90 + tr.lines.length * tr.size * trLh;
  const top = 230 + Math.max(0, (1000 - blockH) / 2);
  ctx.font = `500 ${sa.size}px ${DEVA}`;
  ctx.fillStyle = "#f6ebd4";
  const y = drawLines(ctx, sa.lines, cx, top + sa.size * 1.1, sa.size, 1.6);

  // Translation (English or Hindi).
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(cx - 120, y + 20, 240, 2);
  ctx.fillStyle = "rgba(246,235,212,0.92)";
  ctx.font = `400 ${tr.size}px ${hi ? DEVA : SERIF}`;
  drawLines(ctx, tr.lines, cx, y + 70 + tr.size * 0.8, tr.size, trLh);

  // Footer brand.
  ctx.fillStyle = "#e9a84c";
  ctx.font = `600 40px ${DEVA}`;
  ctx.textAlign = "right";
  ctx.fillText("सा", cx - 70, H - 96);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(246,235,212,0.75)";
  ctx.font = `400 40px ${SERIF}`;
  ctx.fillText("MySarthi", cx - 40, H - 96);
  ctx.textAlign = "center";

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not render image"))), "image/png"));
}

import { shareMessage, verseUrl } from "@/lib/site";

export type ShareResult = "shared" | "downloaded" | "cancelled";

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Always saves the card as a PNG file. */
export async function downloadVerseCard(verse: Verse, lang: CardLang) {
  saveBlob(await renderVerseCard(verse, lang), `mysarthi-gita-${verse.chapter}-${verse.verse}.png`);
}

/** Share the PNG via the Web Share API (files) when the device supports it, else download it. */
export async function shareVerseCard(verse: Verse, lang: CardLang): Promise<ShareResult> {
  const blob = await renderVerseCard(verse, lang);
  const name = `mysarthi-gita-${verse.chapter}-${verse.verse}.png`;
  const file = new File([blob], name, { type: "image/png" });

  if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
    try {
      // The link goes inside `text`: apps like WhatsApp drop a separate `url` when a file is attached.
      await navigator.share({
        files: [file],
        title: `Bhagavad Gita ${verse.chapter}.${verse.verse}`,
        text: shareMessage(`Bhagavad Gita ${verse.chapter}.${verse.verse} · MySarthi`, verseUrl(verse.chapter, verse.verse)),
      });
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      // Any other failure: fall through to download.
    }
  }
  saveBlob(blob, name);
  try { await navigator.clipboard?.writeText(verseUrl(verse.chapter, verse.verse)); } catch { /* clipboard is optional */ }
  return "downloaded";
}
