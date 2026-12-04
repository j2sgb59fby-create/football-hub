import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlayerFilters } from "@/components/PlayerFilters";
import { Crest, Empty, PositionBadge } from "@/components/ui";
import { getProvider } from "@/lib/data";
import type { PlayerListEntry } from "@/lib/data/provider";
import { leagueByCode } from "@/lib/leagues";
import { age } from "@/lib/time";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Spieler" };

const PAGE_SIZE = 40;

type SP = Promise<{ q?: string; liga?: string; pos?: string; sort?: string; seite?: string }>;

export default async function PlayersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  let all: PlayerListEntry[] = [];
  let error: string | null = null;
  try {
    all = await getProvider().getPlayers();
  } catch (e) {
    error = (e as Error).message;
  }
  const q = (sp.q ?? "").trim().toLowerCase();
  const liga = leagueByCode(sp.liga ?? "")?.code;
  const pos = ["TW", "AB", "MF", "ST"].includes(sp.pos ?? "") ? sp.pos : undefined;
  const sort = sp.sort ?? "tore";

  const filtered = all.filter(
    (e) => (!liga || e.team.league === liga) && (!pos || e.player.position === pos) && (!q || e.player.name.toLowerCase().includes(q) || e.team.name.toLowerCase().includes(q)),
  );
  const hasStats = filtered.some((e) => e.stats);
  filtered.sort((a, b) => {
    if (sort === "name" || !hasStats) return a.player.name.localeCompare(b.player.name, "de");
    const k = sort === "vorlagen" ? "assists" : sort === "einsaetze" ? "appearances" : "goals";
    return (b.stats?.[k] ?? 0) - (a.stats?.[k] ?? 0) || (b.stats?.goals ?? 0) - (a.stats?.goals ?? 0) || a.player.name.localeCompare(b.player.name, "de");
  });
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(sp.seite) || 1));
  const list = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pageHref = (n: number) => {
    const p = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => v && k !== "seite" && p.set(k, v));
    if (n > 1) p.set("seite", String(n));
    return `/spieler?${p.toString()}`;
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-accent-soft">Profile & Statistiken</p>
        <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">Spieler</h1>
      </div>
      <Suspense>
        <PlayerFilters />
      </Suspense>
      {error ? (
        <Empty title="Spieler konnten nicht geladen werden" text={error} />
      ) : (
        <>
          <p className="text-sm text-slate-400">{filtered.length.toLocaleString("de-DE")} Spieler gefunden</p>
          {list.length === 0 ? (
            <Empty title="Kein Spieler gefunden" text="Passe die Suche oder die Filter an." />
          ) : (
            <div className="card overflow-x-auto">
              <table className="tabular w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-3 pl-4">Spieler</th>
                    <th className="py-3">Verein</th>
                    <th className="w-14 py-3 text-center">Alter</th>
                    {hasStats && <th className="w-12 py-3 text-center" title="Einsätze">Sp</th>}
                    {hasStats && <th className="w-12 py-3 text-center" title="Tore">T</th>}
                    {hasStats && <th className="w-12 py-3 pr-4 text-center" title="Vorlagen">V</th>}
                  </tr>
                </thead>
                <tbody>
                  {list.map(({ player, team, stats }) => (
                    <tr key={player.id} className="border-b border-line/50 last:border-0 hover:bg-white/[0.02]">
                      <td className="py-1.5 pl-4">
                        <Link href={`/spieler/${player.id}`} className="flex min-h-11 items-center gap-3">
                          <PositionBadge pos={player.position} />
                          <span>
                            <span className="block font-semibold text-white">{player.name}</span>
                            <span className="block text-xs text-slate-500">{player.nationality ?? "–"}</span>
                          </span>
                        </Link>
                      </td>
                      <td>
                        <Link href={`/teams/${team.id}`} className="flex items-center gap-2 text-slate-300 hover:text-white"><Crest team={team} size={20} /><span className="truncate">{team.shortName}</span></Link>
                      </td>
                      <td className="text-center text-slate-400">{age(player.dateOfBirth) ?? "–"}</td>
                      {hasStats && <td className="text-center text-slate-300">{stats?.appearances ?? "–"}</td>}
                      {hasStats && <td className="text-center font-bold text-white">{stats?.goals ?? "–"}</td>}
                      {hasStats && <td className="pr-4 text-center text-slate-300">{stats?.assists ?? "–"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              {page > 1 && <Link href={pageHref(page - 1)} className="flex min-h-11 items-center rounded-xl border border-line bg-surface-2 px-4 text-sm font-semibold text-slate-200">← Zurück</Link>}
              <span className="px-3 text-sm text-slate-400">Seite {page} von {pages}</span>
              {page < pages && <Link href={pageHref(page + 1)} className="flex min-h-11 items-center rounded-xl border border-line bg-surface-2 px-4 text-sm font-semibold text-slate-200">Weiter →</Link>}
            </div>
          )}
          {!hasStats && filtered.length > 0 && <p className="text-xs text-slate-500">Die verbundene Datenquelle liefert keine Spielerstatistiken – sortiert nach Name.</p>}
        </>
      )}
    </div>
  );
}
