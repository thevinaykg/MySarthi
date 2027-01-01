"use client";

import { TapButton } from "@/components/Tap";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronDown, Heart, Square, Volume2 } from "lucide-react";
import { useBookmarks } from "@/lib/storage";
import { useSpeech, type SpeechPart } from "@/lib/speech";
import type { Verse } from "@/types/verse";

type Lang = "sa" | "hi" | "en" | "both";
const TABS: { id: Lang; label: string }[] = [
  { id: "sa", label: "Sanskrit" },
  { id: "hi", label: "Hindi" },
  { id: "en", label: "English" },
  { id: "both", label: "Both" },
];

/** Reveals text grapheme by grapheme (Devanagari conjuncts stay intact), as if it were being recited. */
function Typed({ text, animate, onDone }: { text: string; animate: boolean; onDone?: () => void }) {
  const graphemes = useMemo(
    () => (typeof Intl !== "undefined" && "Segmenter" in Intl ? Array.from(new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(text), (s) => s.segment) : Array.from(text)),
    [text],
  );
  const [count, setCount] = useState(animate ? 0 : graphemes.length);

  useEffect(() => {
    if (!animate) return;
    const step = Math.min(40, Math.max(12, 2600 / graphemes.length));
    const t = setInterval(() => {
      setCount((c) => {
        if (c + 1 >= graphemes.length) clearInterval(t);
        return c + 1;
      });
    }, step);
    return () => clearInterval(t);
  }, [animate, graphemes.length]);

  const finished = count >= graphemes.length;
  useEffect(() => {
    if (finished && animate) onDone?.();
  }, [finished, animate, onDone]);

  return (
    <>
      {/* Screen readers get the whole text at once instead of letter by letter. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {graphemes.slice(0, count).join("")}
        {!finished && <span className="ml-0.5 inline-block w-0.5 animate-pulse bg-marigold-light align-middle">&nbsp;</span>}
      </span>
    </>
  );
}

type Props = {
  verse: Verse;
  /** Type the text out when the verse appears. Reduced-motion users get it instantly. */
  reveal?: boolean;
  /** Lets a parent (e.g. the Krishna centerpiece) pulse while the verse is read aloud. */
  onSpeakingChange?: (speaking: boolean) => void;
  showSpeak?: boolean;
  defaultLang?: Lang;
};

export default function VerseReader({ verse, reveal = true, onSpeakingChange, showSpeak = true, defaultLang = "sa" }: Props) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const [typing, setTyping] = useState(reveal);
  const [open, setOpen] = useState(false);
  const { isBookmarked, toggle } = useBookmarks();
  const { supported, speaking, hasHindiVoice, speak, stop } = useSpeech();
  const saved = isBookmarked(verse.id);

  useEffect(() => onSpeakingChange?.(speaking), [speaking, onSpeakingChange]);
  useEffect(() => stop, [stop]);

  const showSa = lang === "sa";
  const showHi = lang === "hi" || lang === "both";
  const showEn = lang === "en" || lang === "both";
  const { takeaway } = verse;
  const lifeEn = takeaway.en || verse.commentary || "";
  const lifeHi = takeaway.hi;
  const hasLife = !!(lifeEn || lifeHi);

  const pick = (l: Lang) => {
    setTyping(false);
    setLang(l);
  };

  const listen = () => {
    if (speaking) return stop();
    const parts: SpeechPart[] = [];
    if (lang !== "en") parts.push({ text: verse.hindi, lang: "hi-IN" });
    if (lang !== "hi") parts.push({ text: verse.english, lang: "en-IN" });
    speak(parts);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.article layout className="glass glass-strong glass-glow space-y-5 p-5 sm:p-6">
        <header className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold tracking-widest text-label uppercase">
            Chapter {verse.chapter} · Verse {verse.verse}
          </p>
          <div className="flex items-center gap-1.5">
            {showSpeak && supported && (
              <TapButton
                onClick={listen}
                aria-pressed={speaking}
                className={`flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ${speaking ? "bg-marigold text-midnight" : "bg-fg/10 text-fg"}`}
              >
                {speaking ? <Square className="size-4 fill-current" /> : <Volume2 className="size-4" />}
                {speaking ? "Stop" : "Listen"}
              </TapButton>
            )}
            <motion.button
              type="button"
              onClick={() => toggle(verse.id)}
              whileTap={{ scale: 0.8 }}
              aria-pressed={saved}
              aria-label={saved ? "Remove bookmark" : "Bookmark this verse"}
              className="grid size-10 place-items-center rounded-full bg-fg/10"
            >
              <Heart className={`size-5 transition-colors ${saved ? "fill-rose-500 text-rose-500" : "text-fg"}`} />
            </motion.button>
          </div>
        </header>

        {/* Pill switcher */}
        <div
          role="tablist"
          aria-label="Language"
          className="relative grid grid-cols-4 rounded-full bg-fg/10 p-1"
          onKeyDown={(e) => {
            const i = TABS.findIndex((t) => t.id === lang);
            const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            const next = TABS[(i + d + TABS.length) % TABS.length];
            pick(next.id);
            document.getElementById(`tab-${verse.id}-${next.id}`)?.focus();
          }}
        >
          {TABS.map((t) => (
            <TapButton
              key={t.id}
              role="tab"
              id={`tab-${verse.id}-${t.id}`}
              aria-controls={`panel-${verse.id}`}
              tabIndex={lang === t.id ? 0 : -1}
              aria-selected={lang === t.id}
              onClick={() => pick(t.id)}
              className={`relative z-10 h-9 rounded-full text-sm font-medium transition-colors ${lang === t.id ? "text-midnight" : "text-fg-muted"}`}
            >
              {lang === t.id && (
                <motion.span layoutId={`pill-${verse.id}`} className="absolute inset-0 -z-10 rounded-full bg-marigold" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              {t.label}
            </TapButton>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={lang}
            role="tabpanel"
            id={`panel-${verse.id}`}
            aria-labelledby={`tab-${verse.id}-${lang}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="min-h-32 space-y-4"
          >
            {showSa && (
              <>
                <p className="font-deva text-2xl leading-relaxed whitespace-pre-line">
                  <Typed text={verse.sanskrit} animate={typing} onDone={() => setTyping(false)} />
                </p>
                <p className="text-sm text-accent italic whitespace-pre-line">{verse.transliteration}</p>
              </>
            )}
            {showHi && <p lang="hi" className="font-deva text-lg leading-relaxed">{verse.hindi}</p>}
            {showEn && <p lang="en" className={`leading-relaxed ${lang === "both" ? "text-fg-muted" : ""}`}>{verse.english}</p>}
          </motion.div>
        </AnimatePresence>

        {showSpeak && supported && !hasHindiVoice && (lang === "hi" || lang === "both" || lang === "sa") && (
          <p className="text-xs text-fg-muted">This device has no Hindi voice installed, so Hindi may be read poorly. English works everywhere.</p>
        )}

        {hasLife && (
          <div className="rounded-2xl bg-marigold/15 ring-1 ring-marigold/30">
            <TapButton
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="flex min-h-12 w-full items-center justify-between px-4 text-left text-sm font-semibold tracking-wide text-label"
            >
              Practical Life Meaning
              <ChevronDown className={`size-5 transition-transform ${open ? "rotate-180" : ""}`} />
            </TapButton>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2 px-4 pb-4 text-sm leading-relaxed">
                    {lang !== "en" && lifeHi && <p lang="hi" className="font-deva">{lifeHi}</p>}
                    {(lang !== "hi" || !lifeHi) && lifeEn && <p>{lifeEn}</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.article>
    </MotionConfig>
  );
}
