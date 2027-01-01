/** A large, faint sacred-geometry ring: concentric circles, lotus petals and Sudarshan-style spokes. */
const petals = (n: number, r: number, w: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 360;
    return `M0 ${-r} Q${w} ${-r * 0.82} 0 ${-r * 0.62} Q${-w} ${-r * 0.82} 0 ${-r}Z`.concat(`|${a}`);
  });

const SPOKES = Array.from({ length: 36 }, (_, i) => i * 10);

export default function Mandala({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" className={className} fill="none" stroke="currentColor" strokeWidth="0.6" aria-hidden>
      {[190, 176, 150, 118, 84, 52, 22].map((r, i) => (
        <circle key={r} cx="0" cy="0" r={r} strokeDasharray={i === 1 ? "1 5" : undefined} />
      ))}
      {SPOKES.map((a) => (
        <line key={a} x1="0" y1="-176" x2="0" y2={a % 20 === 0 ? -190 : -184} transform={`rotate(${a})`} />
      ))}
      {[
        { n: 16, r: 150, w: 16 },
        { n: 12, r: 118, w: 20 },
        { n: 8, r: 84, w: 22 },
      ].flatMap(({ n, r, w }) =>
        petals(n, r, w).map((p) => {
          const [d, a] = p.split("|");
          return <path key={`${r}-${a}`} d={d} transform={`rotate(${a})`} />;
        }),
      )}
      <path d="M0 -52 L45 26 L-45 26Z" />
      <path d="M0 52 L45 -26 L-45 -26Z" />
    </svg>
  );
}
