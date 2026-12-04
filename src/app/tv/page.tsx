import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { DateStrip } from "@/components/DateStrip";
import { MatchStatusCell } from "@/components/MatchRow";
import { Chip, Crest, Empty, isLive, LeagueLogo, TvBadges } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { BROADCASTERS, leagueByCode } from "@/lib/leagues";
import { berlinDateKey, formatDateKey, isValidDateKey, relativeDayLabel } from "@/lib/time";
import type { BroadcasterId, Match } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "TV-Übersicht" };

type SP = Promise<{ datum?: string; sender?: string }>;

const SENDER_ORDER: BroadcasterId[] = ["sky", "dazn", "prime", "rtl", "ard", "zdf", "sat1", "sport1", "magenta", "other"];

export default async function TvPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const today = berlinDateKey();
  const date = isValidDateKey(sp.datum) ? sp.datum : today;
  const sender = sp.sender && (sp.sender === "unbekannt" || sp.sender in BROADCASTERS) ? sp.sender : "alle";

  let matches: Match[] = [];
  let error: string | null = null;
  try {
    matches = await getProvider().getMatchesByDate(date);
  } catch (e) {
    error = (e as Error).message;
  }

  const href = (p: { datum?: string; sender?: string }) => {
    const q = new URLSearchParams();
    const d = p.datum ?? date;
    const s = p.sender ?? sender;
    if (d !== today) q.set("datum", d);
    if (s !== "alle") q.set("sender", s);
    const str = q.toString();
    return str ? `/tv?${str}` : "/tv";
  };

  const hasChannel = (m: Match, id: string) =>
    id === "unbekannt" ? m.tv.status === "unknown" || m.tv.broadcasts.length === 0 : m.tv.broadcasts.some((b) => b.channel === id);
  const filtered = sender === "alle" ? matches : matches.filter((m) => hasChannel(m, sender));
  const unknownCount = matches.filter((m) => hasChannel(m, "unbekannt")).length;

  // nach Anstoßzeit gruppieren
  const slots = new Map<string, Match[]>();
  for (const m of filtered) {
    const key = m.kickoff;
    slots.set(key, [...(slots.get(key) ?? []), m]);
  }

  return (
    <div className="space-y-5">
      {matches.some(isLive) && <AutoRefresh seconds={30} label={false} />}
      <div>
        <p className="text-sm font-medium text-accent-soft">TV-Übersicht · Deutschland</p>
        <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">Wo läuft das Spiel? – {relativeDayLabel(date, today)}</h1>
        <p className="mt-1 text-sm text-slate-400">{formatDateKey(date)} · Übertragungen in Deutschland, Anstoß in deutscher Zeit</p>
      </div>

      <DateStrip selected={date} buildHref={(d) => href({ datum: d })} />

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        <Chip href={href({ sender: "alle" })} active={sender === "alle"} count={matches.length}>Alle Sender</Chip>
        {SENDER_ORDER.map((id) => {
          const b = BROADCASTERS[id];
          const count = matches.filter((m) => hasChannel(m, id)).length;
          return (
            <Chip key={id} href={href({ sender: id })} active={sender === id} count={count}>
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: b.bg, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.25)" }} />
              {b.name}
            </Chip>
          );
        })}
        <Chip href={href({ sender: "unbekannt" })} active={sender === "unbekannt"} count={unknownCount}>Unbekannt</Chip>
      </div>

      {error ? (
        <Empty title="Daten konnten nicht geladen werden" text={error} />
      ) : filtered.length === 0 ? (
        <Empty title="Keine Spiele für diesen Filter" text="Wähle einen anderen Sender oder ein anderes Datum." />
      ) : (
        <div className="space-y-4">
          {[...slots.entries()].map(([kickoff, list]) => (
            <section key={kickoff} className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-line bg-surface-2/60 px-4 py-2">
                <span className="tabular text-lg font-black text-white">
                  {new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(new Date(kickoff))} Uhr
                </span>
                <span className="text-xs text-slate-500">{list.length} {list.length === 1 ? "Spiel" : "Spiele"}</span>
              </div>
              <div className="divide-y divide-line/70">
                {list.map((m) => (
                  <Link key={m.id} href={`/spiel/${m.id}`} className="grid min-h-16 grid-cols-1 gap-3 px-4 py-3 transition hover:bg-white/[0.03] md:grid-cols-[1fr_260px] md:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <LeagueLogo code={m.league} size={28} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[15px] font-semibold text-white">
                          <Crest team={m.homeTeam} size={20} />
                          <span className="truncate">{m.homeTeam.shortName}</span>
                          <span className="tabular shrink-0 text-slate-400">{m.score.home != null ? `${m.score.home}:${m.score.away}` : "–"}</span>
                          <span className="truncate">{m.awayTeam.shortName}</span>
                          <Crest team={m.awayTeam} size={20} />
                        </div>
                        <p className="text-xs text-slate-500">{leagueByCode(m.league)?.name}{m.matchday ? ` · ${m.matchday}. Spieltag` : ""}</p>
                      </div>
                      <div className="shrink-0 md:hidden"><MatchStatusCell match={m} /></div>
                    </div>
                    <div className="flex items-center justify-between gap-3 md:justify-end">
                      <div className="hidden md:block"><MatchStatusCell match={m} /></div>
                      <div className="flex flex-col items-start gap-1 md:items-end">
                        <TvBadges tv={m.tv} />
                        {m.tv.source && <span className="text-[10px] text-slate-500">Quelle: {m.tv.source}</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <section className="card space-y-3 p-4 text-sm text-slate-300">
        <h2 className="font-bold text-white">So lesen Sie die TV-Angaben</h2>
        <ul className="space-y-2">
          <li className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-[#0b2a6f] px-1.5 py-0.5 text-[11px] font-bold text-white">Sky</span><span className="text-[11px] font-semibold text-emerald-400">✓ bestätigt</span> – Sender stammt aus einer gepflegten, belegten Quelle.</li>
          <li className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-[#f8ff13] px-1.5 py-0.5 text-[11px] font-bold text-[#0c161c]">DAZN</span><span className="rounded bg-amber-500/15 px-1 py-0.5 text-[10px] font-bold uppercase text-amber-300">Demo</span> – fiktive Beispielzuordnung im Demo-Modus, <b>keine</b> echte Übertragung.</li>
          <li className="flex flex-wrap items-center gap-2"><span className="rounded-md border border-dashed border-slate-600 px-1.5 py-0.5 text-[11px] text-slate-400">Sender unbekannt</span> – es liegt keine verlässliche Angabe vor. Wir raten nicht.</li>
        </ul>
        <p className="text-xs text-slate-500">Fußball-APIs liefern üblicherweise keine deutschen TV-Rechte. Bestätigte Übertragungen werden in <code className="rounded bg-surface-3 px-1">src/lib/tv-listings.ts</code> gepflegt oder über eine TV-Datenquelle ergänzt. Rechte ändern sich je Saison – maßgeblich sind die Programmangaben der Sender.</p>
      </section>
    </div>
  );
}
