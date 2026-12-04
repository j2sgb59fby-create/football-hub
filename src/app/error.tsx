"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto mt-10 max-w-lg space-y-3 p-8 text-center">
      <h1 className="text-xl font-bold text-white">Da ist etwas schiefgelaufen</h1>
      <p className="text-sm text-slate-400">{error.message || "Die Daten konnten nicht geladen werden."}</p>
      <button onClick={reset} className="inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-semibold text-white">Erneut versuchen</button>
    </div>
  );
}
