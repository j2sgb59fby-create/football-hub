import Link from "next/link";
import type { Lineup, MatchDetail, MatchEvent, MatchStats } from "@/lib/types";
import { CardIcon, IconBall, IconSwap } from "../icons";
import { PositionBadge } from "../ui";

export const minuteText = (e: Pick<MatchEvent, "minute" | "extra">) => (e.extra ? `${e.minute}+${e.extra}'` : `${e.minute}'`);
const isGoal = (e: MatchEvent) => e.type === "GOAL" || e.type === "PENALTY" || e.type === "OWN_GOAL";

function EventIcon({ e }: { e: MatchEvent }) {
  if (isGoal(e)) return <IconBall className={e.type === "OWN_GOAL" ? "text-red-400" : "text-white"} width={18} height={18} />;
  if (e.type === "YELLOW") return <CardIcon color="yellow" />;
  if (e.type === "RED") return <CardIcon color="red" />;
  if (e.type === "SECOND_YELLOW") return <CardIcon color="yellowred" />;
  return <IconSwap className="text-accent-soft" width={18} height={18} />;
}

function eventTitle(e: MatchEvent) {
  switch (e.type) {
    case "GOAL": return "Tor";
    case "PENALTY": return "Tor (Elfmeter)";
    case "OWN_GOAL": return "Eigentor";
    case "YELLOW": return "Gelbe Karte";
    case "SECOND_YELLOW": return "Gelb-Rote Karte";
    case "RED": return "Rote Karte";
    case "SUB": return "Wechsel";
  }
}

function PlayerLink({ id, name, className = "" }: { id: string | null | undefined; name: string; className?: string }) {
  return id ? <Link href={`/spieler/${id}`} className={`hover:underline ${className}`}>{name}</Link> : <span className={className}>{name}</span>;
}

/** Zeitstrahl mit allen Ereignissen; Heim links, Gast rechts. */
export function Timeline({ match }: { match: MatchDetail }) {
  const events = [...(match.events ?? [])].sort((a, b) => a.minute + (a.extra ?? 0) / 10 - (b.minute + (b.extra ?? 0) / 10));
  let h = 0;
  let a = 0;
  const rows: React.ReactNode[] = [];
  let htInserted = false;
  const htRow = (
    <div key="ht" className="my-2 flex items-center gap-3 text-xs font-semibold text-slate-400">
      <span className="h-px flex-1 bg-line" />
      Halbzeit {match.halftime.home != null ? `${match.halftime.home}:${match.halftime.away}` : ""}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
  for (const e of events) {
    if (!htInserted && e.minute > 45) {
      rows.push(htRow);
      htInserted = true;
    }
    let scoreText = "";
    if (isGoal(e)) {
      if (e.side === "home") h++; else a++;
      scoreText = `${h}:${a}`;
    }
    const content = (
      <div className={`flex min-w-0 flex-col ${e.side === "home" ? "items-end text-right" : "items-start text-left"}`}>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
          {e.type === "SUB" ? <PlayerLink id={e.assistId} name={e.assistName ?? "?"} className="text-emerald-300" /> : <PlayerLink id={e.playerId} name={e.playerName} />}
          {scoreText && <span className="tabular rounded bg-white/10 px-1.5 text-xs">{scoreText}</span>}
        </span>
        <span className="text-xs text-slate-400">
          {e.type === "SUB" ? <>für <PlayerLink id={e.playerId} name={e.playerName} className="text-red-300/90" /></> : e.assistName ? <>Vorlage: <PlayerLink id={e.assistId} name={e.assistName} /></> : eventTitle(e)}
        </span>
      </div>
    );
    rows.push(
      <div key={`${e.type}-${e.minute}-${e.playerId}-${rows.length}`} className="grid grid-cols-[1fr_64px_1fr] items-center gap-2 py-2">
        <div className="flex min-w-0 justify-end">{e.side === "home" && content}</div>
        <div className="flex flex-col items-center gap-1">
          <span className="tabular text-xs font-bold text-slate-400">{minuteText(e)}</span>
          <span className={`flex h-8 w-8 items-center justify-center rounded-full ${isGoal(e) ? "bg-accent/25 ring-1 ring-accent/60" : "bg-surface-3"}`}><EventIcon e={e} /></span>
        </div>
        <div className="min-w-0">{e.side === "away" && content}</div>
      </div>,
    );
  }
  if (!htInserted && (match.status === "FINISHED" || match.status === "HALFTIME" || (match.minute ?? 0) > 45)) rows.push(htRow);
  if (match.status === "FINISHED")
    rows.push(
      <div key="ft" className="mt-2 flex items-center gap-3 text-xs font-semibold text-slate-400">
        <span className="h-px flex-1 bg-line" />Abpfiff {match.score.home}:{match.score.away}<span className="h-px flex-1 bg-line" />
      </div>,
    );
  if (!events.length && match.status === "SCHEDULED") return <p className="py-6 text-center text-sm text-slate-400">Das Spiel hat noch nicht begonnen.</p>;
  if (!events.length) return <p className="py-6 text-center text-sm text-slate-400">Bisher keine Ereignisse.</p>;
  return <div className="divide-y divide-line/40">{rows}</div>;
}

/** Torschützen unter dem Spielstand. */
export function ScorerList({ events, side }: { events: MatchEvent[]; side: "home" | "away" }) {
  const goals = events.filter((e) => isGoal(e) && e.side === side);
  const reds = events.filter((e) => (e.type === "RED" || e.type === "SECOND_YELLOW") && e.side === side);
  if (!goals.length && !reds.length) return null;
  return (
    <ul className="space-y-0.5 text-center text-xs text-slate-300">
      {goals.map((g, i) => (
        <li key={i}>
          {g.playerName.split(" ").slice(-1)[0]} {minuteText(g)}
          {g.type === "PENALTY" ? " (E)" : g.type === "OWN_GOAL" ? " (ET)" : ""}
        </li>
      ))}
      {reds.map((r, i) => (
        <li key={`r${i}`} className="flex items-center justify-center gap-1">
          <CardIcon color={r.type === "RED" ? "red" : "yellowred"} /> {r.playerName.split(" ").slice(-1)[0]} {minuteText(r)}
        </li>
      ))}
    </ul>
  );
}

export function StatsBars({ stats, only }: { stats: MatchStats; only?: (keyof MatchStats)[] }) {
  const all: { key: keyof MatchStats; label: string; v: [number, number]; suffix?: string; decimals?: boolean }[] = [
    { key: "possession", label: "Ballbesitz", v: stats.possession, suffix: "%" },
    { key: "xg", label: "Erwartete Tore (xG)", v: stats.xg, decimals: true },
    { key: "shots", label: "Torschüsse", v: stats.shots },
    { key: "shotsOnTarget", label: "Schüsse aufs Tor", v: stats.shotsOnTarget },
    { key: "corners", label: "Ecken", v: stats.corners },
    { key: "passes", label: "Pässe", v: stats.passes },
    { key: "passAccuracy", label: "Passquote", v: stats.passAccuracy, suffix: "%" },
    { key: "fouls", label: "Fouls", v: stats.fouls },
    { key: "offsides", label: "Abseits", v: stats.offsides },
    { key: "yellowCards", label: "Gelbe Karten", v: stats.yellowCards },
    { key: "redCards", label: "Rote Karten", v: stats.redCards },
  ];
  const rows = only ? all.filter((r) => only.includes(r.key)) : all;
  return (
    <div className="space-y-4">
      {rows.map((r) => {
        const total = r.v[0] + r.v[1];
        const hp = total ? (r.v[0] / total) * 100 : 50;
        const fmt = (n: number) => (r.decimals ? n.toFixed(2) : n) + (r.suffix ?? "");
        const hb = r.v[0] > r.v[1];
        const ab = r.v[1] > r.v[0];
        return (
          <div key={r.label}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className={`tabular font-bold ${hb ? "text-white" : "text-slate-400"}`}>{fmt(r.v[0])}</span>
              <span className="text-xs font-medium text-slate-400">{r.label}</span>
              <span className={`tabular font-bold ${ab ? "text-white" : "text-slate-400"}`}>{fmt(r.v[1])}</span>
            </div>
            <div className="flex h-2 gap-1">
              <div className="flex flex-1 justify-end overflow-hidden rounded-full bg-surface-3">
                <div className={`h-full rounded-full ${hb ? "bg-accent" : "bg-slate-500"}`} style={{ width: `${total ? hp : 0}%` }} />
              </div>
              <div className="flex-1 overflow-hidden rounded-full bg-surface-3">
                <div className={`h-full rounded-full ${ab ? "bg-sky-300" : "bg-slate-500"}`} style={{ width: `${total ? 100 - hp : 0}%` }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Startelf (Liste) und Ersatzbank eines Teams inkl. Ein-/Auswechslungen. */
export function LineupList({ lineup, events, side, title }: { lineup: Lineup; events: MatchEvent[]; side: "home" | "away"; title: string }) {
  const subs = events.filter((e) => e.type === "SUB" && e.side === side);
  const subIn = (id: string) => subs.find((s) => s.assistId === id);
  const subOut = (id: string) => subs.find((s) => s.playerId === id);
  const flags = (id: string) => {
    const pe = events.filter((e) => e.playerId === id);
    return (
      <span className="flex items-center gap-1">
        {pe.filter((e) => e.type === "GOAL" || e.type === "PENALTY").map((_, i) => <IconBall key={i} width={14} height={14} />)}
        {pe.some((e) => e.type === "OWN_GOAL") && <IconBall width={14} height={14} className="text-red-400" />}
        {pe.some((e) => e.type === "YELLOW") && <CardIcon color="yellow" />}
        {pe.some((e) => e.type === "SECOND_YELLOW") && <CardIcon color="yellowred" />}
        {pe.some((e) => e.type === "RED") && <CardIcon color="red" />}
      </span>
    );
  };
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h3 className="font-bold text-white">{title}</h3>
        <span className="rounded-md bg-surface-3 px-2 py-0.5 text-xs font-bold text-slate-300">{lineup.formation ?? "Formation ?"}</span>
      </div>
      <p className="px-4 pt-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Startelf</p>
      <ul className="divide-y divide-line/50 px-2">
        {lineup.startXI.map((p) => {
          const out = subOut(p.playerId);
          return (
            <li key={p.playerId}>
              <Link href={`/spieler/${p.playerId}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-white/[0.03]">
                <span className="tabular w-6 text-right text-sm font-bold text-slate-400">{p.shirtNumber}</span>
                <PositionBadge pos={p.position} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{p.name}</span>
                {flags(p.playerId)}
                {out && <span className="tabular text-xs font-semibold text-red-300">↓ {out.minute}&apos;</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="px-4 pt-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Ersatzbank</p>
      <ul className="divide-y divide-line/50 px-2 pb-2">
        {lineup.bench.map((p) => {
          const inn = subIn(p.playerId);
          return (
            <li key={p.playerId}>
              <Link href={`/spieler/${p.playerId}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-white/[0.03]">
                <span className="tabular w-6 text-right text-sm font-bold text-slate-500">{p.shirtNumber}</span>
                <PositionBadge pos={p.position} />
                <span className={`min-w-0 flex-1 truncate text-sm ${inn ? "font-medium text-white" : "text-slate-400"}`}>{p.name}</span>
                {flags(p.playerId)}
                {inn && <span className="tabular text-xs font-semibold text-emerald-300">↑ {inn.minute}&apos;</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      {lineup.coach && <p className="border-t border-line px-4 py-3 text-sm text-slate-400">Trainer: <span className="font-semibold text-slate-200">{lineup.coach}</span></p>}
    </div>
  );
}
