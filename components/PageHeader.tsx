export default function PageHeader({ title, hi, subtitle }: { title: string; hi: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-3xl font-semibold">
        {title} <span className="font-deva text-xl text-fg-muted">· {hi}</span>
      </h1>
      <p className="mt-1 text-fg-muted">{subtitle}</p>
    </div>
  );
}
