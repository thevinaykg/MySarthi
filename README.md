# MySarthi (Geeta AI)

A mobile-first PWA for reading the Bhagavad Gita in Hindi and English, playing learning games, and learning from an animated Krishna.

**Stack:** Next.js (App Router) · Tailwind CSS v4 · Motion (`motion/react`) · Lucide

## Develop
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Structure
- `app/` routes: Home (Daily Darshan), Explore (chapters → verse list → verse page), Krishna (animated teacher), Play, Saved; `manifest.ts` for PWA install
- `components/` AppShell, floating `Navigation` (pill on mobile, side rail on desktop), theme toggle, `VerseCard`
- `app/globals.css` brand palette (`@theme`), dark/light tokens, and glass utilities: `glass`, `glass-strong`, `glass-glow`, `text-gradient-gold`
- `types/verse.ts` + `data/verse.schema.json` define the verse schema; `data/verses/NN.json` holds all 701 verses, one file per chapter
- `lib/verses.ts`, `lib/chapters.ts` data helpers and metadata for all 18 chapters

## Verse data
All 701 verses are in `data/verses/01.json` … `18.json` (schema: `data/verse.schema.json`). `lib/verses.ts` loads a chapter on demand with a dynamic import, so pages only ship the chapters they show.

Sources (from the free Gita Daily e-book PDFs, gitadaily.org): Sanskrit text; English translation by Swami Sivananda (`english`); the one-line "in plain words" takeaway (`takeaway`), Hindi meaning (`hindi`) and English explanation (`commentary`) were written by Gita Daily with the help of AI. 38 verses (mostly scene-setting ones) have no takeaway in the source, so `takeaway` is empty for them and the UI hides it. `transliteration` (IAST) is generated from the Devanagari, except for the 5 original hand-written samples (2.47, 2.14, 4.7, 6.5, 18.66) which keep their own takeaway, themes and transliteration. `themes` is empty for imported verses.

To regenerate from the PDFs see `scripts/import-gita/README.md`.

Eight verses (1.22, 4.33, 6.38, 8.1, 10.15, 12.3, 12.18, 18.45) had a wrong or placeholder English translation in the PDF, so their `english` was written from the Sanskrit for this app and carries a `translationNote` shown under the verse.
