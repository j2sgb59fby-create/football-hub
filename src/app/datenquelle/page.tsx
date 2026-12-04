import type { Metadata } from "next";
import { getProvider } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Datenquelle" };

function Row({ label, demo, api }: { label: string; demo: string; api: string }) {
  return (
    <tr className="border-b border-line/50 last:border-0">
      <td className="py-2.5 pl-4 font-medium text-white">{label}</td>
      <td className="py-2.5 text-slate-300">{demo}</td>
      <td className="py-2.5 pr-4 text-slate-300">{api}</td>
    </tr>
  );
}

export default function DataSourcePage() {
  const p = getProvider();
  const demo = p.source === "demo";
  const wantedButNoKey = process.env.FOOTBALL_DATA_PROVIDER === "football-data" && !process.env.FOOTBALL_DATA_API_KEY;
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-accent-soft">Einstellungen</p>
        <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">Datenquelle</h1>
      </div>

      <section className={`card flex flex-wrap items-center gap-4 p-5 ${demo ? "border-amber-500/30" : "border-emerald-500/30"}`}>
        <span className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${demo ? "bg-amber-500/15" : "bg-emerald-500/15"}`}>{demo ? "🧪" : "📡"}</span>
        <div className="flex-1">
          <p className="text-lg font-bold text-white">{demo ? "Demo-Modus aktiv" : "Verbunden mit football-data.org"}</p>
          <p className="text-sm text-slate-400">
            {demo
              ? "Es werden fiktive, klar gekennzeichnete Demodaten angezeigt. Keine echten Vereine, Spieler, Ergebnisse oder TV-Rechte."
              : "Spielpläne, Ergebnisse, Tabellen, Torschützen und Kader kommen aus der echten API."}
          </p>
          {wantedButNoKey && <p className="mt-1 text-sm text-red-300">FOOTBALL_DATA_PROVIDER ist gesetzt, aber FOOTBALL_DATA_API_KEY fehlt – daher Demo-Modus.</p>}
        </div>
      </section>

      <section className="card space-y-4 p-5 text-sm text-slate-300">
        <h2 className="text-lg font-bold text-white">Echte API verbinden (football-data.org)</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Kostenlosen API-Schlüssel anfordern: <span className="font-mono text-accent-soft">football-data.org/client/register</span></li>
          <li>Im Projektordner die Datei <code className="rounded bg-surface-3 px-1.5">.env.local</code> anlegen:
            <pre className="mt-2 overflow-x-auto rounded-xl bg-black/40 p-3 font-mono text-xs text-slate-200">{`FOOTBALL_DATA_PROVIDER=football-data
FOOTBALL_DATA_API_KEY=dein-schluessel`}</pre>
          </li>
          <li>Server neu starten (<code className="rounded bg-surface-3 px-1.5">npm run dev</code>) bzw. bei Vercel die Variablen unter „Settings → Environment Variables“ eintragen und neu deployen.</li>
        </ol>
        <p className="text-xs text-slate-500">Der API-Schlüssel wird nur auf dem Server verwendet und nie an den Browser übertragen. Antworten werden zwischengespeichert (Live-Spiele 30 s, Tabellen 5 Min., Kader 24 Std.), um das Anfragelimit des Gratis-Tarifs (10 Anfragen/Minute) einzuhalten.</p>
      </section>

      <section className="card overflow-x-auto">
        <h2 className="px-4 pt-4 text-lg font-bold text-white">Was liefert welche Quelle?</h2>
        <table className="mt-3 w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="py-2 pl-4">Bereich</th><th className="py-2">Demo-Modus</th><th className="py-2 pr-4">football-data.org (Gratis)</th>
            </tr>
          </thead>
          <tbody>
            <Row label="Spiele & Live-Stände" demo="fiktiv, simuliert" api="echt" />
            <Row label="Tabellen & Torschützen" demo="fiktiv, berechnet" api="echt" />
            <Row label="Kader" demo="fiktiv" api="echt" />
            <Row label="Aufstellungen & Ereignisse" demo="fiktiv" api="nur höhere Tarife – sonst „nicht verfügbar“" />
            <Row label="Spielstatistiken" demo="fiktiv" api="nicht enthalten – „nicht verfügbar“" />
            <Row label="Spielerstatistiken" demo="fiktiv" api="nur Torschützenliste" />
            <Row label="TV-Sender (Deutschland)" demo="fiktive Beispielzuordnung" api="nur bestätigte Einträge aus tv-listings.ts, sonst „unbekannt“" />
          </tbody>
        </table>
      </section>

      <section className="card space-y-2 p-5 text-sm text-slate-300">
        <h2 className="text-lg font-bold text-white">Weitere Anbieter anbinden</h2>
        <p>Alle Seiten nutzen die Schnittstelle <code className="rounded bg-surface-3 px-1.5">DataProvider</code> (<code className="rounded bg-surface-3 px-1.5">src/lib/data/provider.ts</code>). Für API-Football, Sportmonks o. Ä. genügt ein weiterer Adapter nach dem Vorbild von <code className="rounded bg-surface-3 px-1.5">src/lib/data/football-data.ts</code>, der in <code className="rounded bg-surface-3 px-1.5">src/lib/data/index.ts</code> ausgewählt wird.</p>
      </section>
    </div>
  );
}
