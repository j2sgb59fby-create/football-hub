import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/AutoRefresh";
import { IconCalendar, IconChevronLeft, IconPin, IconTv, IconWhistle } from "@/components/icons";
import { LineupList, ScorerList, StatsBars, Timeline } from "@/components/match/MatchParts";
import { Pitch } from "@/components/match/Pitch";
import { StandingsTable } from "@/components/StandingsTable";
import { Crest, Empty, isLive, LeagueLogo, minuteLabel, Tabs, TvBadges, Unavailable } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { leagueByCode } from "@/lib/leagues";
import { formatDate, formatTime } from "@/lib/time";
import type { MatchDetail, StandingRow } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SP = Promise<{ tab?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const m = await getProvider().getMatch(id).catch(() => null);
  return { title: m ? `${m.homeTeam.shortName} – ${m.awayTeam.shortName}` : "Spiel" };
}

const TABS = [
  { id: "uebersicht", label: "Übersicht" },
  { id: "aufstellung", label: "Aufstellung" },
  { id: "statistik", label: "Statistiken" },
  { id: "tabelle", label: "Tabelle" },
];

function StatusLine({ m }: { m: MatchDetail }) {
  if (isLive(m))
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1 text-sm font-bold text-red-400">
        <span className="live-dot inline-block h-2 w-2 rounded-full bg-red-500" />
        {m.status === "HALFTIME" ? "Halbzeit" : `Live · ${minuteLabel(m)}`}
      </span>
    );
  if (m.status === "FINISHED") return <span className="rounded-full bg-surface-3 px-3 py-1 text-sm font-semibold text-slate-300">Beendet</span>;
  if (m.status === "POSTPONED") return <span className="rounded-full bg-amber-500/15 px-3 py-1 text-sm font-semibold text-amber-300">Verlegt</span>;
  if (m.status === "CANCELLED") return <span className="rounded-full bg-red-500/15 px-3 py-1 text-sm font-semibold text-red-300">Abgesagt</span>;
  return <span className="rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold text-accent-soft">Anstoß {formatTime(m.kickoff)} Uhr</span>;
}

export default async function MatchPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const tab = TABS.some((t) => t.id === tabParam) ? tabParam! : "uebersicht";
  const provider = getProvider();
  const m = await provider.getMatch(id);
  if (!m) notFound();
  const league = leagueByCode(m.league)!;
  const events = m.events ?? [];
  const hasScore = m.score.home != null;

  let table: StandingRow[] = [];
  if (tab === "tabelle") table = await provider.getStandings(m.league).catch(() => []);

  return (
    <div className="space-y-5">
      {(isLive(m) || m.status === "SCHEDULED") && <AutoRefresh seconds={isLive(m) ? 20 : 60} label={false} />}
      <Link href="/" className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-slate-400 hover:text-white">
        <IconChevronLeft width={18} height={18} /> Alle Spiele
      </Link>

      {/* Kopfbereich */}
      <section className="card relative overflow-hidden p-5 md:p-7">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: `radial-gradient(600px 200px at 20% 0%, ${m.homeTeam.colors[0]}33, transparent), radial-gradient(600px 200px at 80% 0%, ${m.awayTeam.colors[0]}33, transparent)` }} />
        <div className="relative">
          <Link href={`/ligen/${league.slug}`} className="mx-auto mb-5 flex w-fit items-center gap-2 text-sm text-slate-400 hover:text-white">
            <LeagueLogo code={m.league} size={22} />
            <span className="font-semibold">{league.name}</span>
            {m.matchday && <span>· {m.matchday}. Spieltag</span>}
          </Link>
          <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3 md:gap-8">
            <Link href={`/teams/${m.homeTeam.id}`} className="flex flex-col items-center gap-3 text-center">
              <Crest team={m.homeTeam} size={72} />
              <span className="text-base font-bold text-white md:text-xl">{m.homeTeam.name}</span>
            </Link>
            <div className="flex flex-col items-center gap-3 pt-3">
              <div className={`tabular text-5xl font-black tracking-tight md:text-6xl ${isLive(m) ? "text-red-300" : "text-white"}`}>
                {hasScore ? `${m.score.home}:${m.score.away}` : "– : –"}
              </div>
              <StatusLine m={m} />
              {m.halftime.home != null && m.status !== "HALFTIME" && <span className="text-xs text-slate-500">Halbzeit {m.halftime.home}:{m.halftime.away}</span>}
            </div>
            <Link href={`/teams/${m.awayTeam.id}`} className="flex flex-col items-center gap-3 text-center">
              <Crest team={m.awayTeam} size={72} />
              <span className="text-base font-bold text-white md:text-xl">{m.awayTeam.name}</span>
            </Link>
          </div>
          {events.length > 0 && (
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] gap-3 md:gap-8">
              <ScorerList events={events} side="home" />
              <span className="w-24 md:w-40" />
              <ScorerList events={events} side="away" />
            </div>
          )}
        </div>
      </section>

      <Tabs items={TABS.map((t) => ({ href: `/spiel/${m.id}${t.id === "uebersicht" ? "" : `?tab=${t.id}`}`, label: t.label, active: tab === t.id }))} />

      {tab === "uebersicht" && (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <section className="card p-4 md:p-5">
            <h2 className="mb-2 font-bold text-white">Spielverlauf</h2>
            {m.events === null ? <Unavailable what="Spielereignisse" /> : <Timeline match={m} />}
          </section>
          <aside className="space-y-4">
            <section className="card space-y-3 p-4">
              <h2 className="flex items-center gap-2 font-bold text-white"><IconTv width={18} height={18} className="text-accent-soft" /> TV in Deutschland</h2>
              <TvBadges tv={m.tv} />
              <p className="text-xs text-slate-500">
                {m.tv.status === "demo"
                  ? "Fiktive Beispielzuordnung (Demo-Modus) – keine echte Übertragung."
                  : m.tv.status === "confirmed"
                    ? `Quelle: ${m.tv.source}`
                    : "Für dieses Spiel liegt keine bestätigte Angabe vor."}
              </p>
            </section>
            <section className="card divide-y divide-line/60 text-sm">
              <div className="flex items-center gap-3 p-4"><IconCalendar width={18} height={18} className="text-slate-500" /><span className="text-slate-300">{formatDate(m.kickoff, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {formatTime(m.kickoff)} Uhr</span></div>
              <div className="flex items-center gap-3 p-4"><IconPin width={18} height={18} className="text-slate-500" /><span className="text-slate-300">{m.venue ?? "Stadion nicht angegeben"}</span></div>
              <div className="flex items-center gap-3 p-4"><IconWhistle width={18} height={18} className="text-slate-500" /><span className="text-slate-300">{m.referee ? `Schiedsrichter: ${m.referee}` : "Schiedsrichter nicht angegeben"}</span></div>
            </section>
            {m.stats && (
              <section className="card p-4">
                <h2 className="mb-3 font-bold text-white">Kurzstatistik</h2>
                <StatsBars stats={m.stats} only={["possession", "xg", "shots", "shotsOnTarget", "corners"]} />
                <Link href={`/spiel/${m.id}?tab=statistik`} scroll={false} className="mt-4 block text-center text-sm font-semibold text-accent-soft">Alle Statistiken →</Link>
              </section>
            )}
          </aside>
        </div>
      )}

      {tab === "aufstellung" &&
        (m.lineups ? (
          <div className="space-y-5">
            <section className="card space-y-3 p-3 md:p-4">
              <div className="flex items-center justify-between px-1 text-sm">
                <span className="flex items-center gap-2 font-bold text-white"><Crest team={m.homeTeam} size={22} />{m.homeTeam.shortName} <span className="rounded bg-surface-3 px-1.5 text-xs text-slate-300">{m.lineups.home.formation}</span></span>
                <span className="flex items-center gap-2 font-bold text-white"><span className="rounded bg-surface-3 px-1.5 text-xs text-slate-300">{m.lineups.away.formation}</span>{m.awayTeam.shortName}<Crest team={m.awayTeam} size={22} /></span>
              </div>
              <Pitch home={m.lineups.home} away={m.lineups.away} homeTeam={m.homeTeam} awayTeam={m.awayTeam} events={events} />
            </section>
            <div className="grid gap-5 md:grid-cols-2">
              <LineupList lineup={m.lineups.home} events={events} side="home" title={m.homeTeam.name} />
              <LineupList lineup={m.lineups.away} events={events} side="away" title={m.awayTeam.name} />
            </div>
          </div>
        ) : m.status === "SCHEDULED" && provider.source === "demo" ? (
          <Empty title="Aufstellungen noch nicht bekannt" text="Die Aufstellungen werden etwa 60 Minuten vor Anpfiff veröffentlicht." />
        ) : (
          <Unavailable what="Aufstellungen" />
        ))}

      {tab === "statistik" &&
        (m.stats ? (
          <section className="card p-4 md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold text-white"><Crest team={m.homeTeam} size={24} />{m.homeTeam.shortName}</span>
              <span className="flex items-center gap-2 font-bold text-white">{m.awayTeam.shortName}<Crest team={m.awayTeam} size={24} /></span>
            </div>
            <StatsBars stats={m.stats} />
          </section>
        ) : m.status === "SCHEDULED" ? (
          <Empty title="Noch keine Statistiken" text="Statistiken werden nach dem Anpfiff angezeigt." />
        ) : (
          <Unavailable what="Spielstatistiken" />
        ))}

      {tab === "tabelle" &&
        (table.length ? <StandingsTable rows={table} league={m.league} highlight={[m.homeTeam.id, m.awayTeam.id]} /> : <Unavailable what="Tabelle" />)}
    </div>
  );
}
