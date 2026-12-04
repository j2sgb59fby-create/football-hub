import type { Metadata } from "next";
import Link from "next/link";
import { Crest, Empty, LeagueLogo } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { LEAGUES } from "@/lib/leagues";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ligen" };

export default async function LeaguesPage() {
  const p = getProvider();
  const data = await Promise.all(
    LEAGUES.map(async (l) => {
      try {
        const [league, table, scorers] = await Promise.all([p.getLeague(l.code), p.getStandings(l.code), p.getScorers(l.code, 1)]);
        return { meta: l, league, top: table.slice(0, 3), scorer: scorers[0] ?? null, error: null as string | null };
      } catch (e) {
        return { meta: l, league: null, top: [], scorer: null, error: (e as Error).message };
      }
    }),
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-accent-soft">Top-5-Ligen Europas</p>
        <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">Ligen</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {data.map(({ meta, league, top, scorer, error }) => (
          <Link key={meta.code} href={`/ligen/${meta.slug}`} className="card group block overflow-hidden transition hover:border-accent/60">
            <div className="flex items-center gap-3 p-4" style={{ background: `linear-gradient(90deg, ${meta.color}26, transparent)` }}>
              <LeagueLogo code={meta.code} size={44} />
              <div>
                <p className="text-lg font-black text-white">{meta.name}</p>
                <p className="text-xs text-slate-400">
                  {meta.flag} {meta.country}
                  {league ? ` · Saison ${league.season}` : ""}
                  {league?.currentMatchday ? ` · ${league.currentMatchday}. Spieltag` : ""}
                </p>
              </div>
              <span className="ml-auto text-sm font-semibold text-accent-soft opacity-0 transition group-hover:opacity-100">Öffnen →</span>
            </div>
            {error ? (
              <p className="p-4 text-sm text-red-300">{error}</p>
            ) : (
              <div className="space-y-1 p-4 pt-2">
                {top.map((r) => (
                  <div key={r.team.id} className="tabular flex items-center gap-3 py-1 text-sm">
                    <span className="w-5 font-bold text-slate-400">{r.position}</span>
                    <Crest team={r.team} size={20} />
                    <span className="flex-1 truncate font-semibold text-white">{r.team.name}</span>
                    <span className="text-slate-400">{r.played} Sp.</span>
                    <span className="w-8 text-right font-black text-white">{r.points}</span>
                  </div>
                ))}
                {top.length === 0 && <p className="text-sm text-slate-400">Noch keine Tabelle verfügbar.</p>}
                {scorer && (
                  <p className="mt-2 border-t border-line pt-3 text-xs text-slate-400">
                    Top-Torschütze: <span className="font-semibold text-slate-200">{scorer.player.name}</span> ({scorer.team.shortName}) · <b className="text-white">{scorer.goals}</b> Tore
                  </p>
                )}
              </div>
            )}
          </Link>
        ))}
      </div>
      {data.length === 0 && <Empty title="Keine Ligen" />}
    </div>
  );
}
