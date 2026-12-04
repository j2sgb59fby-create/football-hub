import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardIcon, IconBall } from "@/components/icons";
import { Crest, Empty, POSITION_LABEL, PositionBadge } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { leagueByCode } from "@/lib/leagues";
import { age, formatDate } from "@/lib/time";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const p = await getProvider().getPlayer(id).catch(() => null);
  return { title: p?.player.name ?? "Spieler" };
}

export default async function PlayerPage({ params }: { params: Params }) {
  const { id } = await params;
  const d = await getProvider().getPlayer(id);
  if (!d) notFound();
  const { player, team, stats, recent } = d;
  const league = team ? leagueByCode(team.league) : null;
  const a = age(player.dateOfBirth);

  const facts: [string, string][] = [
    ["Position", player.detailedPosition ?? POSITION_LABEL[player.position]],
    ["Nationalität", player.nationality ?? "–"],
    ["Geburtsdatum", player.dateOfBirth ? `${new Date(player.dateOfBirth).toLocaleDateString("de-DE", { timeZone: "UTC" })}${a ? ` (${a} J.)` : ""}` : "–"],
    ["Rückennummer", player.shirtNumber?.toString() ?? "–"],
  ];
  if (player.height) facts.push(["Größe", `${player.height} cm`]);
  if (player.foot) facts.push(["Starker Fuß", player.foot]);

  return (
    <div className="space-y-5">
      <section className="card relative overflow-hidden p-5 md:p-6">
        {team && <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: `radial-gradient(500px 220px at 0% 0%, ${team.colors[0]}40, transparent)` }} />}
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 text-3xl font-black" style={{ background: team?.colors[0] ?? "#1e293b", borderColor: team?.colors[1] ?? "#334155", color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>
            {player.shirtNumber ?? "?"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2"><PositionBadge pos={player.position} /><span className="text-sm text-slate-400">{player.detailedPosition ?? POSITION_LABEL[player.position]}</span></div>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-white md:text-3xl">{player.name}</h1>
            {team && (
              <Link href={`/teams/${team.id}`} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
                <Crest team={team} size={22} /> {team.name}{league ? <span className="font-normal text-slate-500">· {league.name}</span> : null}
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <section className="card divide-y divide-line/60">
          <h2 className="px-4 py-3 font-bold text-white">Steckbrief</h2>
          {facts.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between px-4 py-3 text-sm"><span className="text-slate-400">{k}</span><span className="font-semibold text-slate-100">{v}</span></div>
          ))}
        </section>

        <div className="space-y-5">
          {stats ? (
            <section>
              <h2 className="mb-3 font-bold text-white">Saisonstatistik</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  ["Einsätze", stats.appearances],
                  ["Startelf", stats.starts],
                  ["Minuten", stats.minutes.toLocaleString("de-DE")],
                  ["Tore", stats.goals],
                  ["Vorlagen", stats.assists],
                  ["Scorerpunkte", stats.goals + stats.assists],
                  ["Gelbe Karten", stats.yellowCards],
                  ["Platzverweise", stats.redCards],
                ].map(([l, v]) => (
                  <div key={l} className="card p-4"><p className="tabular text-2xl font-black text-white">{v}</p><p className="text-xs text-slate-400">{l}</p></div>
                ))}
              </div>
            </section>
          ) : (
            <Empty title="Saisonstatistik nicht verfügbar" text="Die verbundene Datenquelle liefert für diesen Spieler keine Statistiken. Es werden keine Werte geschätzt." />
          )}

          {recent.length > 0 && (
            <section className="card overflow-hidden">
              <h2 className="border-b border-line px-4 py-3 font-bold text-white">Letzte Spiele</h2>
              <ul className="divide-y divide-line/50">
                {recent.map((r) => (
                  <li key={r.match.id}>
                    <Link href={`/spiel/${r.match.id}`} className="grid min-h-14 grid-cols-[70px_1fr_auto] items-center gap-3 px-4 py-2 hover:bg-white/[0.03]">
                      <span className="text-xs text-slate-400">{formatDate(r.match.kickoff)}</span>
                      <span className="flex min-w-0 items-center gap-2 text-sm text-white">
                        <Crest team={r.match.homeTeam} size={18} />
                        <span className="truncate">{r.match.homeTeam.shortName}</span>
                        <b className="tabular">{r.match.score.home}:{r.match.score.away}</b>
                        <span className="truncate">{r.match.awayTeam.shortName}</span>
                        <Crest team={r.match.awayTeam} size={18} />
                      </span>
                      <span className="flex items-center gap-1.5 text-xs">
                        {Array.from({ length: r.goals }).map((_, i) => <IconBall key={i} width={15} height={15} />)}
                        {r.assists > 0 && <span className="rounded bg-accent/20 px-1 font-bold text-accent-soft">{r.assists}V</span>}
                        {r.yellow && <CardIcon color="yellow" />}
                        {r.red && <CardIcon color="red" />}
                        <span className={`rounded px-1.5 py-0.5 font-semibold ${r.involvement === "Startelf" ? "bg-emerald-500/15 text-emerald-300" : r.involvement === "Eingewechselt" ? "bg-sky-500/15 text-sky-300" : "bg-slate-500/15 text-slate-400"}`}>{r.involvement}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
