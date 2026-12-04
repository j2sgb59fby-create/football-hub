export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Lädt">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-3" />
      <div className="h-14 animate-pulse rounded-xl bg-surface-2" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="card space-y-3 p-4">
          <div className="h-5 w-40 animate-pulse rounded bg-surface-3" />
          {[0, 1, 2].map((j) => <div key={j} className="h-12 animate-pulse rounded-lg bg-surface-2" />)}
        </div>
      ))}
    </div>
  );
}
