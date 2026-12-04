import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-lg space-y-3 p-8 text-center">
      <p className="text-5xl font-black text-accent-soft">404</p>
      <h1 className="text-xl font-bold text-white">Seite nicht gefunden</h1>
      <p className="text-sm text-slate-400">Dieses Spiel, Team oder dieser Spieler existiert nicht (mehr).</p>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-semibold text-white">Zu den Spielen</Link>
    </div>
  );
}
