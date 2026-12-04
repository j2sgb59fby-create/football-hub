import Link from "next/link";
import type { Lineup, LineupPlayer, MatchEvent, Team } from "@/lib/types";
import { CardIcon } from "../icons";

type Side = "home" | "away";

/** Leitet Spielfeld-Koordinaten aus der Formation ab, falls die Quelle keine liefert. */
function withCoordinates(l: Lineup): { players: LineupPlayer[]; derived: boolean } | null {
  if (l.startXI.every((p) => p.x != null && p.y != null)) return { players: l.startXI, derived: false };
  const lines = (l.formation ?? "").split("-").map(Number).filter((n) => n > 0);
  if (l.startXI.length !== 11 || lines.reduce((a, b) => a + b, 0) !== 10) return null;
  const out: LineupPlayer[] = [{ ...l.startXI[0], x: 50, y: 5 }];
  let i = 1;
  lines.forEach((count, li) => {
    const y = 22 + (li * 60) / Math.max(1, lines.length - 1);
    for (let k = 0; k < count; k++) {
      out.push({ ...l.startXI[i++], x: ((k + 1) * 100) / (count + 1), y: Math.min(82, y) });
    }
  });
  return { players: out, derived: true };
}

function surname(name: string) {
  const parts = name.split(" ");
  return parts.length > 1 ? parts.slice(1).join(" ") : name;
}

function PlayerMarker({ p, color, text, events }: { p: LineupPlayer; color: string; text: string; events: MatchEvent[] }) {
  const goals = events.filter((e) => (e.type === "GOAL" || e.type === "PENALTY") && e.playerId === p.playerId).length;
  const ownGoals = events.filter((e) => e.type === "OWN_GOAL" && e.playerId === p.playerId).length;
  const yellow = events.some((e) => e.type === "YELLOW" && e.playerId === p.playerId);
  const red = events.find((e) => (e.type === "RED" || e.type === "SECOND_YELLOW") && e.playerId === p.playerId);
  const subOff = events.find((e) => e.type === "SUB" && e.playerId === p.playerId);
  return (
    <Link href={`/spieler/${p.playerId}`} className="group flex w-[72px] flex-col items-center gap-0.5">
      <span className="relative">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 text-[13px] font-extrabold shadow-lg shadow-black/40 transition group-hover:scale-110 md:h-10 md:w-10"
          style={{ background: color, color: text, borderColor: "rgba(255,255,255,.85)" }}
        >
          {p.shirtNumber ?? ""}
        </span>
        {goals + ownGoals > 0 && (
          <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-black text-slate-900" title={`${goals} Tor(e)${ownGoals ? `, ${ownGoals} Eigentor` : ""}`}>
            ⚽{goals + ownGoals > 1 ? goals + ownGoals : ""}
          </span>
        )}
        {(yellow || red) && (
          <span className="absolute -left-1.5 -top-1">
            <CardIcon color={red ? (red.type === "SECOND_YELLOW" ? "yellowred" : "red") : "yellow"} />
          </span>
        )}
        {subOff && (
          <span className="absolute -bottom-1 -right-2 rounded bg-slate-900/90 px-1 text-[9px] font-bold text-red-300" title={`Ausgewechselt (${subOff.minute}.)`}>
            ↓{subOff.minute}&apos;
          </span>
        )}
      </span>
      <span className="max-w-full truncate rounded bg-black/35 px-1.5 text-[11px] font-semibold text-white">{surname(p.name)}</span>
    </Link>
  );
}

function readableText(hex: string) {
  const c = hex.replace("#", "");
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#0f172a" : "#ffffff";
}

function Markings({ vertical }: { vertical: boolean }) {
  const s = "rgba(255,255,255,.45)";
  return vertical ? (
    <svg viewBox="0 0 68 105" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <rect x="1" y="1" width="66" height="103" fill="none" stroke={s} strokeWidth=".5" />
      <line x1="1" y1="52.5" x2="67" y2="52.5" stroke={s} strokeWidth=".5" />
      <circle cx="34" cy="52.5" r="9.15" fill="none" stroke={s} strokeWidth=".5" />
      <rect x="13.85" y="1" width="40.3" height="16.5" fill="none" stroke={s} strokeWidth=".5" />
      <rect x="24.85" y="1" width="18.3" height="5.5" fill="none" stroke={s} strokeWidth=".5" />
      <rect x="13.85" y="87.5" width="40.3" height="16.5" fill="none" stroke={s} strokeWidth=".5" />
      <rect x="24.85" y="98.5" width="18.3" height="5.5" fill="none" stroke={s} strokeWidth=".5" />
    </svg>
  ) : (
    <svg viewBox="0 0 105 68" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <rect x="1" y="1" width="103" height="66" fill="none" stroke={s} strokeWidth=".4" />
      <line x1="52.5" y1="1" x2="52.5" y2="67" stroke={s} strokeWidth=".4" />
      <circle cx="52.5" cy="34" r="9.15" fill="none" stroke={s} strokeWidth=".4" />
      <circle cx="52.5" cy="34" r=".6" fill={s} />
      <rect x="1" y="13.85" width="16.5" height="40.3" fill="none" stroke={s} strokeWidth=".4" />
      <rect x="1" y="24.85" width="5.5" height="18.3" fill="none" stroke={s} strokeWidth=".4" />
      <rect x="87.5" y="13.85" width="16.5" height="40.3" fill="none" stroke={s} strokeWidth=".4" />
      <rect x="98.5" y="24.85" width="5.5" height="18.3" fill="none" stroke={s} strokeWidth=".4" />
    </svg>
  );
}

export function Pitch({ home, away, homeTeam, awayTeam, events }: { home: Lineup; away: Lineup; homeTeam: Team; awayTeam: Team; events: MatchEvent[] }) {
  const h = withCoordinates(home);
  const a = withCoordinates(away);
  if (!h || !a) return null;
  const hc = homeTeam.colors[0];
  const ac = awayTeam.colors[0] === hc ? awayTeam.colors[1] : awayTeam.colors[0];

  const pos = (p: LineupPlayer, side: Side, vertical: boolean) => {
    const x = p.x ?? 50;
    const y = p.y ?? 50;
    const lat = 6 + x * 0.88; // seitlicher Abstand zum Rand
    if (vertical) return side === "home" ? { left: `${lat}%`, top: `${95 - y * 0.47}%` } : { left: `${100 - lat}%`, top: `${5 + y * 0.47}%` };
    return side === "home" ? { left: `${2.5 + y * 0.54}%`, top: `${lat}%` } : { left: `${97.5 - y * 0.54}%`, top: `${100 - lat}%` };
  };

  const render = (vertical: boolean) => (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-emerald-900/60 ${vertical ? "pitch-v aspect-[68/105]" : "pitch aspect-[105/68]"}`}>
      <Markings vertical={vertical} />
      {(["home", "away"] as const).map((side) =>
        (side === "home" ? h : a).players.map((p) => (
          <div key={`${side}-${p.playerId}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={pos(p, side, vertical)}>
            <PlayerMarker p={p} color={side === "home" ? hc : ac} text={readableText(side === "home" ? hc : ac)} events={events} />
          </div>
        )),
      )}
    </div>
  );

  return (
    <div className="space-y-2">
      <div className="hidden md:block">{render(false)}</div>
      <div className="md:hidden">{render(true)}</div>
      {(h.derived || a.derived) && <p className="text-xs text-slate-500">Positionen auf dem Feld aus der gemeldeten Formation abgeleitet.</p>}
    </div>
  );
}
