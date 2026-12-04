import Link from "next/link";
import { formatDate, formatTime } from "@/lib/time";
import type { Match } from "@/lib/types";
import { Crest, isLive, LiveBadge, TvBadges } from "./ui";

export function MatchStatusCell({ match, showDate = false }: { match: Match; showDate?: boolean }) {
  if (isLive(match)) return <LiveBadge match={match} />;
  if (match.status === "FINISHED")
    return (
      <span className="flex flex-col items-center leading-tight">
        <span className="text-xs font-semibold text-slate-400">Ende</span>
        {showDate && <span className="text-[11px] text-slate-500">{formatDate(match.kickoff)}</span>}
      </span>
    );
  if (match.status === "POSTPONED") return <span className="text-xs font-semibold text-amber-400">Verlegt</span>;
  if (match.status === "CANCELLED") return <span className="text-xs font-semibold text-red-400">Abgesagt</span>;
  return (
    <span className="flex flex-col items-center leading-tight">
      <span className="tabular text-sm font-semibold text-white">{formatTime(match.kickoff)}</span>
      {showDate && <span className="text-[11px] text-slate-500">{formatDate(match.kickoff)}</span>}
    </span>
  );
}

function TeamName({ name, winner, align }: { name: string; winner: boolean | null; align: "left" | "right" }) {
  return (
    <span className={`min-w-0 truncate text-[15px] ${align === "right" ? "text-right" : "text-left"} ${winner === false ? "text-slate-400" : "font-semibold text-white"}`}>
      {name}
    </span>
  );
}

export function MatchRow({ match, showDate = false, showTv = true }: { match: Match; showDate?: boolean; showTv?: boolean }) {
  const live = isLive(match);
  const hasScore = match.score.home != null && match.score.away != null;
  const finished = match.status === "FINISHED";
  const hw = finished && hasScore ? match.score.home! > match.score.away! : null;
  const aw = finished && hasScore ? match.score.away! > match.score.home! : null;

  return (
    <Link
      href={`/spiel/${match.id}`}
      className={`group grid min-h-16 grid-cols-[64px_1fr] items-center gap-2 px-3 py-2.5 transition hover:bg-white/[0.03] active:bg-white/[0.06] md:grid-cols-[72px_1fr_auto] md:px-4 ${live ? "bg-red-500/[0.04]" : ""}`}
    >
      <div className="flex justify-center">
        <MatchStatusCell match={match} showDate={showDate} />
      </div>
      <div className="grid min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-3">
        <div className="flex min-w-0 items-center justify-end gap-2">
          <TeamName name={match.homeTeam.shortName} winner={hw} align="right" />
          <Crest team={match.homeTeam} size={26} />
        </div>
        <div className={`tabular flex min-w-14 justify-center rounded-lg px-2 py-1 text-base font-bold ${live ? "bg-red-500/15 text-red-300" : hasScore ? "bg-surface-3 text-white" : "text-slate-500"}`}>
          {hasScore ? `${match.score.home} : ${match.score.away}` : "– : –"}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <Crest team={match.awayTeam} size={26} />
          <TeamName name={match.awayTeam.shortName} winner={aw} align="left" />
        </div>
      </div>
      {showTv && (
        <div className="col-span-2 flex justify-end md:col-span-1 md:w-44">
          <TvBadges tv={match.tv} compact />
        </div>
      )}
    </Link>
  );
}
