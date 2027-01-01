/** Two huge, blurred colour fields drifting over ~1 minute. Pure CSS transforms, so it costs nothing at rest. */
export default function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="ambient-a absolute -top-1/4 -left-1/4 size-[70vmax] rounded-full opacity-[0.14] [background:radial-gradient(circle,#2b8a7e,transparent_65%)]" />
      <div className="ambient-b absolute -right-1/4 -bottom-1/4 size-[60vmax] rounded-full opacity-[0.12] [background:radial-gradient(circle,#1e6f78,transparent_62%)]" />
      <div className="ambient-a absolute top-1/3 right-0 size-[34vmax] rounded-full opacity-[0.12] [background:radial-gradient(circle,#c98c9b,transparent_65%)]" />
    </div>
  );
}
