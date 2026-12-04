import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { DateStrip } from "@/components/DateStrip";
import { MatchRow } from "@/components/MatchRow";
import { Chip, Empty, isLive, LeagueLogo } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { LEAGUES, leagueByCode } from "@/lib/leagues";
import { berlinDateKey, formatDateKey, isValidDateKey, relativeDayLabel } from "@/lib/time";
import type { LeagueCode, Match } from "@/lib/types";

export const dynamic = "force-dynamic";

type SP = Promise<{ datum?: string; liga?: string; status?: string }>;

const STATUS_FILTERS = [
  { id: "alle", label: "Alle" },
  { id: "live", label: "Live" },
  { id: "anstehend", label: "Anstehend" },
  { id: "beendet", label: "Beendet" },
] as const;

function matchesStatus(m: Match, status: string) {
  if (status === "live") return isLive(m);
  if (status === "anstehend") return m.status === "SCHEDULED";
  if (status === "beendet") return m.status === "FINISHED";
  return true;
}

export default async function HomePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const today = berlinDateKey();
  const date = isValidDateKey(sp.datum) ? sp.datum : today;
  const liga = leagueByCode(sp.liga ?? "")?.code ?? "alle";
  const status = STATUS_FILTERS.some((s) => s.id === sp.status) ? sp.status! : "alle";

  const provider = getProvider();
  let all: Match[] = [];
  let error: string | null = null;
  try {
    all = await provider.getMatchesByDate(date);
  } catch (e) {
    error = (e as Error).message;
  }

  const href = (p: { datum?: string; liga?: string; status?: string }) => {
    const q = new URLSearchParams();
    const d = p.datum ?? date;
    const l = p.liga ?? liga;
    const s = p.status ?? status;
    if (d !== today) q.set("datum", d);
    if (l !== "alle") q.set("liga", l);
    if (s !== "alle") q.set("status", s);
    const str = q.toString();
    return str ? `/?${str}` : "/";
  };

  const byLeague = all.filter((m) => liga === "alle" || m.league === liga);
  const filtered = byLeague.filter((m) => matchesStatus(m, status));
  const liveCount = all.filter(isLive).length;
  const groups = LEAGUES.map((l) => ({ league: l, matches: filtered.filter((m) => m.league === l.code) })).filter((g) => g.matches.length);

  return (
    <div className="space-y-5">
      {liveCount > 0 && <AutoRefresh seconds={30} label={false} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-accent-soft">{relativeDayLabel(date, today)}</p>
          <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">{formatDateKey(date)}</h1>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span><b className="text-white">{all.length}</b> Spiele</span>
          {liveCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-red-400">
              <span className="live-dot inline-block h-2 w-2 rounded-full bg-red-500" />
              <b>{liveCount}</b> live
            </span>
          )}
        </div>
      </div>

      <DateStrip selected={date} buildHref={(d) => href({ datum: d })} />

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        <Chip href={href({ liga: "alle" })} active={liga === "alle"} count={all.length}>Alle Ligen</Chip>
        {LEAGUES.map((l) => (
          <Chip key={l.code} href={href({ liga: l.code })} active={liga === l.code} count={all.filter((m) => m.league === l.code).length}>
            <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
            {l.name}
          </Chip>
        ))}
      </div>

      <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 md:inline-flex">
        {STATUS_FILTERS.map((s) => {
          const count = byLeague.filter((m) => matchesStatus(m, s.id)).length;
          const active = status === s.id;
          return (
            <Link key={s.id} href={href({ status: s.id })} scroll={false} className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition md:flex-none ${active ? "bg-surface-3 text-white" : "text-slate-400 hover:text-white"}`}>
              {s.id === "live" && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
              {s.label}
              <span className="tabular text-xs text-slate-500">{count}</span>
            </Link>
          );
        })}
      </div>

      {error ? (
        <Empty title="Daten konnten nicht geladen werden" text={error} />
      ) : groups.length === 0 ? (
        <Empty
          title={status === "live" ? "Gerade läuft kein Spiel" : "Keine Spiele gefunden"}
          text={`Für ${relativeDayLabel(date, today).toLowerCase() === "heute" ? "heute" : formatDateKey(date)} gibt es mit diesen Filtern keine Spiele in den Top-5-Ligen.`}
        />
      ) : (
        <div className="space-y-4">
          {groups.map(({ league, matches }) => (
            <section key={league.code} className="card overflow-hidden">
              <Link href={`/ligen/${league.slug}`} className="flex min-h-12 items-center gap-3 border-b border-line px-4 py-2.5 hover:bg-white/[0.03]">
                <LeagueLogo code={league.code as LeagueCode} size={26} />
                <div className="min-w-0">
                  <p className="font-bold text-white">{league.name}</p>
                  <p className="text-xs text-slate-500">
                    {league.flag} {league.country}
                    {matches[0].matchday ? ` · ${matches[0].matchday}. Spieltag` : ""}
                  </p>
                </div>
                <span className="ml-auto text-xs font-semibold text-accent-soft">Tabelle →</span>
              </Link>
              <div className="divide-y divide-line/70">
                {matches.map((m) => (
                  <MatchRow key={m.id} match={m} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <p className="text-center text-xs text-slate-500">Alle Anstoßzeiten in deutscher Zeit (MEZ/MESZ). {provider.source === "demo" ? "Demodaten – fiktiv." : "Quelle: football-data.org"}</p>
    </div>
  );
}
