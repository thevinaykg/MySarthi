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
- `app/` routes: Home (Daily Darshan), Explore, Krishna (animated teacher), Play, Saved; `manifest.ts` for PWA install
- `components/` AppShell, floating `Navigation` (pill on mobile, side rail on desktop), theme toggle, `VerseCard`
- `app/globals.css` brand palette (`@theme`), dark/light tokens, and glass utilities: `glass`, `glass-strong`, `glass-glow`, `text-gradient-gold`
- `types/verse.ts` + `data/verse.schema.json` define the verse schema; `data/verses.json` holds sample verses (2.47, 2.14, 4.7, 6.5, 18.66)
- `lib/verses.ts`, `lib/chapters.ts` data helpers and metadata for all 18 chapters

## Adding verses
Append objects to `data/verses.json` following `data/verse.schema.json` (id `"<chapter>.<verse>"`, Devanagari, IAST transliteration, Hindi and English meaning, bilingual takeaway, themes).
