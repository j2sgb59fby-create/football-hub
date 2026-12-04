import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchRow } from "@/components/MatchRow";
import { Crest, Empty, FormPill, LeagueLogo, POSITION_LABEL, PositionBadge, Tabs } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { leagueByCode } from "@/lib/leagues";
import { age } from "@/lib/time";
import type { Position } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const t = await getProvider().getTeam(id).catch(() => null);
  return { title: t?.team.name ?? "Team" };
}

const TABS = [
  { id: "kader", label: "Kader" },
  { id: "spiele", label: "Spiele" },
  { id: "statistik", label: "Statistiken" },
];

export default async function TeamPage({ params, searchParams }: { params: Params; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const { tab: t } = await searchParams;
  const tab = TABS.some((x) => x.id === t) ? t! : "kader";
  const p = getProvider();
  const detail = await p.getTeam(id);
  if (!detail) notFound();
  const { team, squad, matches } = detail;
  const league = leagueByCode(team.league)!;
  const standings = await p.getStandings(team.league).catch(() => []);
  const row = standings.find((r) => r.team.id === team.id || r.team.name === team.name);
  const finished = matches.filter((m) => m.status === "FINISHED").sort((a, b) => b.kickoff.localeCompare(a.kickoff));
  const upcoming = matches.filter((m) => m.status !== "FINISHED").sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  const hasStats = squad.some((s) => s.stats);

  const groups: Position[] = ["TW", "AB", "MF", "ST"];

  return (
    <div className="space-y-5">
      <section className="card relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: `radial-gradient(500px 220px at 0% 0%, ${team.colors[0]}40, transparent)` }} />
        <div className="relative flex flex-wrap items-center gap-5">
          <Crest team={team} size={88} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">{team.name}</h1>
            <Link href={`/ligen/${league.slug}`} className="mt-1 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
              <LeagueLogo code={team.league} size={20} /> {league.name}
            </Link>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
              {team.venue && <span>🏟️ {team.venue}</span>}
              {team.founded && <span>Gegründet {team.founded}</span>}
              {team.coach && <span>Trainer: <b className="text-slate-200">{team.coach}</b></span>}
            </div>
          </div>
          {row && (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-surface-3/70 px-4 py-2"><p className="text-2xl font-black text-white">{row.position}.</p><p className="text-[11px] text-slate-400">Platz</p></div>
              <div className="rounded-xl bg-surface-3/70 px-4 py-2"><p className="text-2xl font-black text-white">{row.points}</p><p className="text-[11px] text-slate-400">Punkte</p></div>
              <div className="rounded-xl bg-surface-3/70 px-4 py-2"><p className="tabular text-2xl font-black text-white">{row.goalsFor}:{row.goalsAgainst}</p><p className="text-[11px] text-slate-400">Tore</p></div>
            </div>
          )}
        </div>
        {row && row.form.length > 0 && (
          <div className="relative mt-4 flex items-center gap-2 text-xs text-slate-400">Form: {row.form.map((f, i) => <FormPill key={i} r={f} />)}</div>
        )}
      </section>

      <Tabs items={TABS.map((x) => ({ href: `/teams/${team.id}${x.id === "kader" ? "" : `?tab=${x.id}`}`, label: x.label, active: tab === x.id }))} />

      {tab === "kader" &&
        (squad.length === 0 ? (
          <Empty title="Kader nicht verfügbar" text="Die Datenquelle liefert für diesen Verein keinen Kader." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {groups.map((g) => {
              const list = squad.filter((s) => s.player.position === g).sort((a, b) => (a.player.shirtNumber ?? 99) - (b.player.shirtNumber ?? 99));
              if (!list.length) return null;
              return (
                <section key={g} className="card overflow-hidden">
                  <h2 className="flex items-center justify-between border-b border-line px-4 py-3 font-bold text-white">{POSITION_LABEL[g]} <span className="text-xs font-medium text-slate-500">{list.length} Spieler</span></h2>
                  <ul className="divide-y divide-line/50">
                    {list.map(({ player, stats }) => (
                      <li key={player.id}>
                        <Link href={`/spieler/${player.id}`} className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-white/[0.03]">
                          <span className="tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-sm font-bold text-slate-200">{player.shirtNumber ?? "–"}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-white">{player.name}</p>
                            <p className="truncate text-xs text-slate-400">{player.detailedPosition ?? POSITION_LABEL[player.position]}{player.nationality ? ` · ${player.nationality}` : ""}{age(player.dateOfBirth) ? ` · ${age(player.dateOfBirth)} J.` : ""}</p>
                          </div>
                          {stats && (
                            <div className="tabular flex gap-3 text-right text-xs text-slate-400">
                              <span title="Einsätze"><b className="block text-sm text-white">{stats.appearances}</b>Sp</span>
                              <span title="Tore"><b className="block text-sm text-white">{stats.goals}</b>T</span>
                              <span title="Vorlagen"><b className="block text-sm text-white">{stats.assists}</b>V</span>
                            </div>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        ))}

      {tab === "spiele" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-4 py-3 font-bold text-white">Nächste Spiele</h2>
            <div className="divide-y divide-line/70">{upcoming.slice(0, 10).map((m) => <MatchRow key={m.id} match={m} showDate showTv={false} />)}</div>
            {!upcoming.length && <p className="p-4 text-sm text-slate-400">Keine anstehenden Spiele.</p>}
          </section>
          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-4 py-3 font-bold text-white">Letzte Ergebnisse</h2>
            <div className="divide-y divide-line/70">{finished.slice(0, 10).map((m) => <MatchRow key={m.id} match={m} showDate showTv={false} />)}</div>
            {!finished.length && <p className="p-4 text-sm text-slate-400">Noch keine Ergebnisse.</p>}
          </section>
        </div>
      )}

      {tab === "statistik" && (
        <div className="space-y-5">
          {row ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ["Spiele", row.played],
                ["Siege", row.won],
                ["Unentschieden", row.draw],
                ["Niederlagen", row.lost],
                ["Tore", row.goalsFor],
                ["Gegentore", row.goalsAgainst],
                ["Ø Tore / Spiel", row.played ? (row.goalsFor / row.played).toFixed(2) : "–"],
                ["Punkte / Spiel", row.played ? (row.points / row.played).toFixed(2) : "–"],
              ].map(([l, v]) => (
                <div key={l} className="card p-4"><p className="tabular text-2xl font-black text-white">{v}</p><p className="text-xs text-slate-400">{l}</p></div>
              ))}
            </div>
          ) : (
            <Empty title="Keine Tabellendaten" />
          )}
          {hasStats ? (
            <div className="grid gap-5 md:grid-cols-3">
              {([
                ["Meiste Tore", "goals"],
                ["Meiste Vorlagen", "assists"],
                ["Meiste Einsatzminuten", "minutes"],
              ] as const).map(([title, key]) => {
                const top = [...squad].filter((s) => s.stats).sort((a, b) => b.stats![key] - a.stats![key]).slice(0, 5);
                return (
                  <section key={key} className="card overflow-hidden">
                    <h3 className="border-b border-line px-4 py-3 font-bold text-white">{title}</h3>
                    <ol className="divide-y divide-line/50">
                      {top.map((s, i) => (
                        <li key={s.player.id}>
                          <Link href={`/spieler/${s.player.id}`} className="flex min-h-11 items-center gap-3 px-4 hover:bg-white/[0.03]">
                            <span className="w-4 text-sm font-bold text-slate-500">{i + 1}</span>
                            <PositionBadge pos={s.player.position} />
                            <span className="flex-1 truncate text-sm font-medium text-white">{s.player.name}</span>
                            <span className="tabular font-black text-white">{s.stats![key]}</span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </section>
                );
              })}
            </div>
          ) : (
            <Empty title="Spielerstatistiken nicht verfügbar" text="Die verbundene Datenquelle liefert keine Spielerstatistiken pro Verein." />
          )}
        </div>
      )}
    </div>
  );
}
