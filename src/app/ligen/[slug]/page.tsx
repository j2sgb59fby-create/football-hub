import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/AutoRefresh";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { MatchRow } from "@/components/MatchRow";
import { StandingsTable } from "@/components/StandingsTable";
import { Crest, Empty, isLive, LeagueLogo, PositionBadge, Tabs } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { leagueBySlug } from "@/lib/leagues";
import { formatDateKey, berlinDateKey } from "@/lib/time";
import type { Match } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;
type SP = Promise<{ tab?: string; spieltag?: string; sort?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  return { title: leagueBySlug(slug)?.name ?? "Liga" };
}

const TABS = [
  { id: "tabelle", label: "Tabelle" },
  { id: "spielplan", label: "Spielplan" },
  { id: "ergebnisse", label: "Ergebnisse" },
  { id: "torschuetzen", label: "Torschützen" },
];

function groupByDay(matches: Match[]) {
  const map = new Map<string, Match[]>();
  for (const m of matches) {
    const k = berlinDateKey(new Date(m.kickoff));
    map.set(k, [...(map.get(k) ?? []), m]);
  }
  return [...map.entries()];
}

export default async function LeaguePage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const meta = leagueBySlug(slug);
  if (!meta) notFound();
  const tab = TABS.some((t) => t.id === sp.tab) ? sp.tab! : "tabelle";
  const p = getProvider();

  let error: string | null = null;
  const league = await p.getLeague(meta.code).catch((e) => {
    error = (e as Error).message;
    return null;
  });
  const base = `/ligen/${meta.slug}`;
  const tabHref = (id: string) => (id === "tabelle" ? base : `${base}?tab=${id}`);

  let content: React.ReactNode = null;
  try {
    if (tab === "tabelle") {
      const rows = await p.getStandings(meta.code);
      content = rows.length ? <StandingsTable rows={rows} league={meta.code} /> : <Empty title="Noch keine Tabelle" text="Die Saison hat noch nicht begonnen." />;
    } else if (tab === "spielplan" || tab === "ergebnisse") {
      const all = await p.getLeagueMatches(meta.code);
      if (tab === "spielplan") {
        const days = [...new Set(all.map((m) => m.matchday).filter((x): x is number => x != null))].sort((a, b) => a - b);
        const current = league?.currentMatchday ?? days[0] ?? 1;
        const md = Number(sp.spieltag) && days.includes(Number(sp.spieltag)) ? Number(sp.spieltag) : current;
        const list = all.filter((m) => m.matchday === md);
        const prev = days[days.indexOf(md) - 1];
        const next = days[days.indexOf(md) + 1];
        const mdHref = (n: number) => `${base}?tab=spielplan&spieltag=${n}`;
        content = (
          <div className="space-y-4">
            {list.some(isLive) && <AutoRefresh seconds={30} label={false} />}
            <div className="flex items-center gap-2">
              {prev ? (
                <Link href={mdHref(prev)} scroll={false} className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-slate-300 hover:text-white" aria-label="Vorheriger Spieltag"><IconChevronLeft /></Link>
              ) : <span className="h-11 w-11" />}
              <div className="flex-1 text-center">
                <p className="text-lg font-black text-white">{md}. Spieltag</p>
                {md === current && <p className="text-xs font-semibold text-accent-soft">Aktueller Spieltag</p>}
              </div>
              {next ? (
                <Link href={mdHref(next)} scroll={false} className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-slate-300 hover:text-white" aria-label="Nächster Spieltag"><IconChevronRight /></Link>
              ) : <span className="h-11 w-11" />}
            </div>
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0">
              {days.map((d) => (
                <Link key={d} href={mdHref(d)} scroll={false} className={`tabular flex h-10 min-w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold ${d === md ? "border-accent bg-accent text-white" : d === current ? "border-accent/50 bg-surface-2 text-accent-soft" : "border-line bg-surface-2 text-slate-400 hover:text-white"}`}>
                  {d}
                </Link>
              ))}
            </div>
            {groupByDay(list).map(([day, ms]) => (
              <section key={day} className="card overflow-hidden">
                <h3 className="border-b border-line px-4 py-2.5 text-sm font-bold text-slate-300">{formatDateKey(day)}</h3>
                <div className="divide-y divide-line/70">{ms.map((m) => <MatchRow key={m.id} match={m} />)}</div>
              </section>
            ))}
            {list.length === 0 && <Empty title="Keine Spiele an diesem Spieltag" />}
          </div>
        );
      } else {
        const done = all.filter((m) => m.status === "FINISHED").sort((a, b) => b.kickoff.localeCompare(a.kickoff));
        const byMd = new Map<number, Match[]>();
        for (const m of done) byMd.set(m.matchday ?? 0, [...(byMd.get(m.matchday ?? 0) ?? []), m]);
        content = done.length ? (
          <div className="space-y-4">
            {[...byMd.entries()].map(([md, ms]) => (
              <section key={md} className="card overflow-hidden">
                <h3 className="border-b border-line px-4 py-2.5 text-sm font-bold text-slate-300">{md ? `${md}. Spieltag` : "Ohne Spieltag"}</h3>
                <div className="divide-y divide-line/70">{ms.map((m) => <MatchRow key={m.id} match={m} showDate showTv={false} />)}</div>
              </section>
            ))}
          </div>
        ) : (
          <Empty title="Noch keine Ergebnisse" />
        );
      }
    } else {
      const sort = sp.sort === "vorlagen" ? "vorlagen" : "tore";
      const rows = await p.getScorers(meta.code, 30);
      const sorted = sort === "vorlagen" ? [...rows].sort((a, b) => b.assists - a.assists || b.goals - a.goals) : rows;
      content = rows.length ? (
        <div className="space-y-3">
          <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 md:inline-flex">
            {[["tore", "Nach Toren"], ["vorlagen", "Nach Vorlagen"]].map(([id, label]) => (
              <Link key={id} href={`${base}?tab=torschuetzen${id === "vorlagen" ? "&sort=vorlagen" : ""}`} scroll={false} className={`flex min-h-10 flex-1 items-center justify-center rounded-lg px-4 text-sm font-semibold md:flex-none ${sort === id ? "bg-surface-3 text-white" : "text-slate-400"}`}>{label}</Link>
            ))}
          </div>
          <div className="card overflow-x-auto">
            <table className="tabular w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="w-12 py-3 pl-4">#</th>
                  <th className="py-3">Spieler</th>
                  <th className="py-3">Verein</th>
                  <th className="w-14 py-3 text-center" title="Spiele">Sp</th>
                  <th className="w-16 py-3 text-center" title="Vorlagen">Vorl.</th>
                  <th className="w-14 py-3 text-center" title="davon Elfmeter">Elf.</th>
                  <th className="w-16 py-3 pr-4 text-center font-bold text-slate-300">Tore</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r, i) => (
                  <tr key={r.player.id} className="border-b border-line/50 last:border-0 hover:bg-white/[0.02]">
                    <td className="py-2.5 pl-4 font-bold text-slate-400">{sort === "tore" ? r.rank : i + 1}</td>
                    <td><Link href={`/spieler/${r.player.id}`} className="flex min-h-10 items-center gap-2 font-semibold text-white hover:text-accent-soft"><PositionBadge pos={r.player.position} />{r.player.name}</Link></td>
                    <td><Link href={`/teams/${r.team.id}`} className="flex items-center gap-2 text-slate-300 hover:text-white"><Crest team={r.team} size={20} />{r.team.shortName}</Link></td>
                    <td className="text-center text-slate-400">{r.appearances || "–"}</td>
                    <td className={`text-center ${sort === "vorlagen" ? "text-lg font-black text-white" : "text-slate-300"}`}>{r.assists}</td>
                    <td className="text-center text-slate-400">{r.penalties}</td>
                    <td className={`pr-4 text-center ${sort === "tore" ? "text-lg font-black text-white" : "text-slate-300"}`}>{r.goals}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Empty title="Noch keine Torschützen" />
      );
    }
  } catch (e) {
    content = <Empty title="Daten konnten nicht geladen werden" text={(e as Error).message} />;
  }

  return (
    <div className="space-y-5">
      <section className="card flex items-center gap-4 overflow-hidden p-5" style={{ background: `linear-gradient(100deg, ${meta.color}30, transparent 60%)` }}>
        <LeagueLogo code={meta.code} size={56} />
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">{meta.name}</h1>
          <p className="text-sm text-slate-400">
            {meta.flag} {meta.country} · {meta.teamCount} Vereine
            {league ? ` · Saison ${league.season}` : ""}
            {league?.currentMatchday ? ` · ${league.currentMatchday}. von ${league.totalMatchdays} Spieltagen` : ""}
          </p>
          {error && <p className="text-sm text-red-300">{error}</p>}
        </div>
      </section>
      <Tabs items={TABS.map((t) => ({ href: tabHref(t.id), label: t.label, active: tab === t.id }))} />
      {content}
    </div>
  );
}
