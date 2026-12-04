import type { Metadata } from "next";
import Link from "next/link";
import { Crest, Empty, PositionBadge } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { leagueByCode } from "@/lib/leagues";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Suche" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim().toLowerCase();
  const p = getProvider();
  if (term.length < 2) return <Empty title="Suchbegriff eingeben" text="Gib mindestens zwei Zeichen ein, um nach Teams oder Spielern zu suchen." />;

  let error: string | null = null;
  const [teams, players] = await Promise.all([p.getTeams(), p.getPlayers()]).catch((e) => {
    error = (e as Error).message;
    return [[], []] as const;
  });
  const t = teams.filter((x) => x.name.toLowerCase().includes(term) || x.shortName.toLowerCase().includes(term) || x.tla.toLowerCase() === term).slice(0, 20);
  const pl = players.filter((x) => x.player.name.toLowerCase().includes(term)).slice(0, 40);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black tracking-tight text-white">Suche: „{q}“</h1>
      {error && <Empty title="Suche fehlgeschlagen" text={error} />}
      <section>
        <h2 className="mb-3 font-bold text-white">Teams <span className="text-sm font-normal text-slate-500">({t.length})</span></h2>
        {t.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.map((team) => (
              <Link key={team.id} href={`/teams/${team.id}`} className="card flex min-h-16 items-center gap-3 p-3 hover:border-accent/60">
                <Crest team={team} size={36} />
                <div className="min-w-0"><p className="truncate font-bold text-white">{team.name}</p><p className="text-xs text-slate-400">{leagueByCode(team.league)?.name}</p></div>
              </Link>
            ))}
          </div>
        ) : <p className="text-sm text-slate-400">Keine Teams gefunden.</p>}
      </section>
      <section>
        <h2 className="mb-3 font-bold text-white">Spieler <span className="text-sm font-normal text-slate-500">({pl.length})</span></h2>
        {pl.length ? (
          <div className="card divide-y divide-line/50">
            {pl.map(({ player, team }) => (
              <Link key={player.id} href={`/spieler/${player.id}`} className="flex min-h-14 items-center gap-3 px-4 hover:bg-white/[0.03]">
                <PositionBadge pos={player.position} />
                <span className="flex-1 truncate font-semibold text-white">{player.name}</span>
                <span className="flex items-center gap-2 text-sm text-slate-400"><Crest team={team} size={20} />{team.shortName}</span>
              </Link>
            ))}
          </div>
        ) : <p className="text-sm text-slate-400">Keine Spieler gefunden.</p>}
      </section>
    </div>
  );
}
