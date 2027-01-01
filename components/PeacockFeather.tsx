/** A minimal line-drawn peacock feather: curved quill, fine barbs, and the iridescent "eye" near the tip. */
const N = 34;
const quill = (t: number): [number, number] => {
  // Quadratic curve from the base (50,290) up to the tip (56,20), bowing slightly left.
  const x = (1 - t) ** 2 * 50 + 2 * (1 - t) * t * 30 + t * t * 56;
  const y = (1 - t) ** 2 * 290 + 2 * (1 - t) * t * 150 + t * t * 20;
  return [x, y];
};

const BARBS = Array.from({ length: N }, (_, i) => {
  const t = 0.18 + (i / (N - 1)) * 0.78;
  const [x, y] = quill(t);
  const len = 6 + 30 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - 0.35 * t);
  const lift = 9 + 6 * t;
  return { x, y, len, lift };
});

export default function PeacockFeather({ className = "" }: { className?: string }) {
  const [tx, ty] = quill(0.86);
  return (
    <svg viewBox="0 0 110 300" className={className} fill="none" aria-hidden>
      <defs>
        <radialGradient id="feather-eye" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#1e6f78" />
          <stop offset="0.45" stopColor="#2b8a7e" />
          <stop offset="0.72" stopColor="#e9a84c" />
          <stop offset="1" stopColor="#1e6f78" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke="currentColor" strokeLinecap="round">
        <path d={`M50 290 Q30 150 56 20`} strokeWidth="1.6" />
        {BARBS.map((b, i) => (
          <g key={i} strokeWidth="0.7" opacity="0.85">
            <path d={`M${b.x} ${b.y} q${-b.len * 0.5} ${-b.lift * 0.4} ${-b.len} ${-b.lift}`} />
            <path d={`M${b.x} ${b.y} q${b.len * 0.5} ${-b.lift * 0.4} ${b.len} ${-b.lift}`} />
          </g>
        ))}
      </g>
      <ellipse cx={tx} cy={ty - 6} rx="17" ry="24" fill="url(#feather-eye)" opacity="0.9" />
      <ellipse cx={tx} cy={ty - 6} rx="9" ry="14" stroke="#e9a84c" strokeWidth="0.8" opacity="0.8" />
      <ellipse cx={tx} cy={ty - 4} rx="4" ry="7" fill="#0f172a" opacity="0.75" />
    </svg>
  );
}
