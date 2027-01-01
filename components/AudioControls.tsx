"use client";

import { useEffect, useState } from "react";
import { Music, SlidersHorizontal, VolumeX } from "lucide-react";
import { duckMusic, setMusicOn, setMusicVolume, syncMusic, useMusic } from "@/lib/music";
import { useSpeechActivity } from "@/lib/speech";

/**
 * Floating lofi control: tap the note to mute or unmute, open it for a volume slider.
 * Browsers block sound until the first tap, so music begins on the first touch anywhere when it is switched on.
 */
export default function AudioControls() {
  const { on, volume } = useMusic();
  const [open, setOpen] = useState(false);
  const speaking = useSpeechActivity();

  useEffect(() => {
    duckMusic(speaking);
  }, [speaking]);

  useEffect(() => {
    if (!on) return;
    const start = () => void syncMusic();
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, [on]);

  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[4.5rem] z-40 flex items-center gap-2 md:top-4 md:right-4">
      <div className={`glass items-center rounded-full px-3 py-2 ${open ? "flex" : "hidden sm:flex"}`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={on ? volume : 0}
          onChange={(e) => void setMusicVolume(Number(e.target.value))}
          aria-label="Background music volume"
          className="w-24 accent-[var(--color-marigold)]"
        />
      </div>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Music volume"
        className="glass grid size-10 place-items-center rounded-full text-fg-muted transition active:scale-90 sm:hidden"
      >
        <SlidersHorizontal className="size-4" />
      </button>
      <button
        onClick={() => void setMusicOn(!on)}
        aria-pressed={on}
        aria-label={on ? "Mute lofi music" : "Play lofi music"}
        className={`glass grid size-10 place-items-center rounded-full transition active:scale-90 ${on ? "text-marigold-light" : "text-fg-muted"}`}
      >
        {on ? <Music className="size-5" /> : <VolumeX className="size-5" />}
      </button>
    </div>
  );
}
