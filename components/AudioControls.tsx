"use client";

import { useEffect, useState } from "react";
import { Music, SlidersHorizontal, VolumeX } from "lucide-react";
import { duckMusic, setMusicOn, setMusicVolume, syncMusic, useMusic } from "@/lib/music";
import { useSpeechActivity } from "@/lib/speech";
import { loadNeural, setNeuralEnabled, useNeural } from "@/lib/neuralVoice";

/**
 * Floating lofi control: tap the note to mute or unmute, open it for a volume slider.
 * Browsers block sound until the first tap, so music begins on the first touch anywhere when it is switched on.
 */
export default function AudioControls() {
  const { on, volume } = useMusic();
  const [open, setOpen] = useState(false);
  const speaking = useSpeechActivity();
  const neural = useNeural();

  useEffect(() => {
    // Returning visitors who opted in: the model is already in the browser cache, so this is quick.
    if (neural.enabled && neural.status === "off") void loadNeural().catch(() => {});
  }, [neural.enabled, neural.status]);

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
        onClick={() => void setNeuralEnabled(!neural.enabled)}
        aria-pressed={neural.enabled}
        title="Natural English voice (one-time ~90 MB download)"
        className={`glass h-10 rounded-full px-3 text-xs font-medium transition active:scale-95 ${neural.enabled ? "text-marigold-light" : "text-fg-muted"} ${open ? "" : "hidden sm:block"}`}
      >
        {!neural.enabled ? "Natural voice" : neural.status === "loading" ? `Loading ${neural.progress}%` : neural.status === "error" ? "Voice failed" : "Natural voice ✓"}
      </button>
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
