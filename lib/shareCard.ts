import type { Verse } from "@/types/verse";

/**
 * Renders a verse as a 1080x1350 PNG quote card (fits Instagram feed / WhatsApp) with the Canvas API.
 * Canvas text goes through the browser's own shaping engine, so Devanagari conjuncts and matras render
 * correctly with whatever Devanagari system font the device has; no font files are bundled.
 */
const W = 1080;
const H = 1350;
const PAD = 90;
const DEVA = '"Noto Sans Devanagari", "Noto Serif Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", "Mangal", sans-serif';
const SANS = 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", "Noto Sans", sans-serif';
const SERIF = 'ui-serif, "New York", Georgia, "Noto Serif", serif';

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
  if (document.fonts?.ready) await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";

  // Background: brand midnight -> twilight with teal and marigold glows.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0b1026");
  bg.addColorStop(1, "#1b1646");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  for (const [cx, cy, r, color] of [
    [140, 60, 700, "rgba(13,148,136,0.38)"],
    [W - 60, 200, 620, "rgba(245,158,11,0.24)"],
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
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.stroke();

  const cx = W / 2;
  const textW = W - PAD * 2 - 40;

  // Header label.
  ctx.fillStyle = "#fbbf24";
  ctx.font = `600 34px ${SANS}`;
  ctx.letterSpacing = "8px";
  ctx.fillText(`BHAGAVAD GITA · ${verse.chapter}.${verse.verse}`, cx, 150);
  ctx.letterSpacing = "0px";

  // Divider.
  ctx.fillStyle = "rgba(251,191,36,0.6)";
  ctx.fillRect(cx - 40, 184, 80, 3);

  // Sanskrit.
  ctx.fillStyle = "#fdf8ec";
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
  ctx.fillStyle = "#fdf8ec";
  const y = drawLines(ctx, sa.lines, cx, top + sa.size * 1.1, sa.size, 1.6);

  // Translation (English or Hindi).
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(cx - 120, y + 20, 240, 2);
  ctx.fillStyle = "rgba(253,248,236,0.92)";
  ctx.font = `400 ${tr.size}px ${hi ? DEVA : SERIF}`;
  drawLines(ctx, tr.lines, cx, y + 70 + tr.size * 0.8, tr.size, trLh);

  // Footer brand.
  ctx.fillStyle = "#fbbf24";
  ctx.font = `600 40px ${DEVA}`;
  ctx.textAlign = "right";
  ctx.fillText("सा", cx - 70, H - 96);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(253,248,236,0.75)";
  ctx.font = `600 30px ${SANS}`;
  ctx.letterSpacing = "6px";
  ctx.fillText("MYSARTHI", cx - 40, H - 98);
  ctx.textAlign = "center";
  ctx.letterSpacing = "0px";

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not render image"))), "image/png"));
}

export type ShareResult = "shared" | "downloaded" | "cancelled";

/** Share the PNG via the Web Share API (files) when the device supports it, else download it. */
export async function shareVerseCard(verse: Verse, lang: CardLang): Promise<ShareResult> {
  const blob = await renderVerseCard(verse, lang);
  const name = `mysarthi-gita-${verse.chapter}-${verse.verse}.png`;
  const file = new File([blob], name, { type: "image/png" });

  if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `Bhagavad Gita ${verse.chapter}.${verse.verse}` });
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      // Any other failure: fall through to download.
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "downloaded";
}
