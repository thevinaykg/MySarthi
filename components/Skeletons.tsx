/** Loading placeholders. Decorative: announced once as "Loading" via the polite status wrapper. */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div aria-hidden className="mb-6 space-y-3">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-4 w-72 max-w-full" />
      </div>
      <ul aria-hidden className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="glass flex items-center gap-4 p-4">
            <div className="skeleton size-12 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VerseSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading verse…</span>
      <div aria-hidden className="glass-strong glass-glow space-y-5 p-6">
        <div className="flex items-center justify-between">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton size-10 rounded-full" />
        </div>
        <div className="skeleton h-10 w-full rounded-full" />
        <div className="space-y-3">
          <div className="skeleton h-7 w-full" />
          <div className="skeleton h-7 w-5/6" />
          <div className="skeleton h-4 w-2/3" />
        </div>
        <div className="skeleton h-12 w-full rounded-2xl" />
      </div>
    </div>
  );
}
