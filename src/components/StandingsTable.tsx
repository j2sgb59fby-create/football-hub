import Link from "next/link";
import type { LeagueCode, StandingRow } from "@/lib/types";
import { Crest, FormPill } from "./ui";

type Zone = { from: number; to: number; color: string; label: string };

// Vereinfachte Platzierungszonen (ohne Sonderregeln wie Pokalsieger oder Lizenzentzug)
export const ZONES: Record<LeagueCode, Zone[]> = {
  BL1: [
    { from: 1, to: 4, color: "#3b82f6", label: "Champions League" },
    { from: 5, to: 5, color: "#f97316", label: "Europa League" },
    { from: 6, to: 6, color: "#22c55e", label: "Conference League (Quali.)" },
    { from: 16, to: 16, color: "#eab308", label: "Relegation" },
    { from: 17, to: 18, color: "#ef4444", label: "Abstieg" },
  ],
  PL: [
    { from: 1, to: 4, color: "#3b82f6", label: "Champions League" },
    { from: 5, to: 5, color: "#f97316", label: "Europa League" },
    { from: 6, to: 6, color: "#22c55e", label: "Conference League (Quali.)" },
    { from: 18, to: 20, color: "#ef4444", label: "Abstieg" },
  ],
  PD: [
    { from: 1, to: 4, color: "#3b82f6", label: "Champions League" },
    { from: 5, to: 5, color: "#f97316", label: "Europa League" },
    { from: 6, to: 6, color: "#22c55e", label: "Conference League (Quali.)" },
    { from: 18, to: 20, color: "#ef4444", label: "Abstieg" },
  ],
  SA: [
    { from: 1, to: 4, color: "#3b82f6", label: "Champions League" },
    { from: 5, to: 5, color: "#f97316", label: "Europa League" },
    { from: 6, to: 6, color: "#22c55e", label: "Conference League (Quali.)" },
    { from: 18, to: 20, color: "#ef4444", label: "Abstieg" },
  ],
  FL1: [
    { from: 1, to: 3, color: "#3b82f6", label: "Champions League" },
    { from: 4, to: 4, color: "#60a5fa", label: "Champions League (Quali.)" },
    { from: 5, to: 5, color: "#f97316", label: "Europa League" },
    { from: 6, to: 6, color: "#22c55e", label: "Conference League (Quali.)" },
    { from: 16, to: 16, color: "#eab308", label: "Relegation" },
    { from: 17, to: 18, color: "#ef4444", label: "Abstieg" },
  ],
};

export function StandingsTable({ rows, league, highlight = [], compact = false }: { rows: StandingRow[]; league: LeagueCode; highlight?: string[]; compact?: boolean }) {
  const zoneOf = (pos: number) => ZONES[league].find((z) => pos >= z.from && pos <= z.to);
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="tabular w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="w-12 py-3 pl-4">#</th>
              <th className="py-3">Verein</th>
              <th className="w-10 py-3 text-center" title="Spiele">Sp</th>
              {!compact && <th className="w-10 py-3 text-center" title="Siege">S</th>}
              {!compact && <th className="w-10 py-3 text-center" title="Unentschieden">U</th>}
              {!compact && <th className="w-10 py-3 text-center" title="Niederlagen">N</th>}
              <th className="w-16 py-3 text-center" title="Tore">Tore</th>
              <th className="w-12 py-3 text-center" title="Tordifferenz">Diff</th>
              <th className="w-12 py-3 text-center font-bold text-slate-300" title="Punkte">Pkt</th>
              {!compact && <th className="hidden w-36 py-3 pr-4 md:table-cell">Form</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const zone = zoneOf(r.position);
              const hl = highlight.includes(r.team.id);
              return (
                <tr key={r.team.id} className={`border-b border-line/50 last:border-0 ${hl ? "bg-accent/10" : "hover:bg-white/[0.02]"}`}>
                  <td className="relative py-2.5 pl-4 font-bold text-slate-300">
                    {zone && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r" style={{ background: zone.color }} title={zone.label} />}
                    {r.position}
                  </td>
                  <td className="py-1.5">
                    <Link href={`/teams/${r.team.id}`} className="flex min-h-9 items-center gap-2.5 font-semibold text-white hover:text-accent-soft">
                      <Crest team={r.team} size={22} />
                      <span className="truncate">{r.team.name}</span>
                    </Link>
                  </td>
                  <td className="text-center text-slate-300">{r.played}</td>
                  {!compact && <td className="text-center text-slate-400">{r.won}</td>}
                  {!compact && <td className="text-center text-slate-400">{r.draw}</td>}
                  {!compact && <td className="text-center text-slate-400">{r.lost}</td>}
                  <td className="text-center text-slate-300">{r.goalsFor}:{r.goalsAgainst}</td>
                  <td className={`text-center ${r.goalDifference > 0 ? "text-emerald-400" : r.goalDifference < 0 ? "text-red-400" : "text-slate-400"}`}>{r.goalDifference > 0 ? `+${r.goalDifference}` : r.goalDifference}</td>
                  <td className="text-center text-base font-black text-white">{r.points}</td>
                  {!compact && (
                    <td className="hidden pr-4 md:table-cell">
                      <span className="flex gap-1">{r.form.map((f, i) => <FormPill key={i} r={f} />)}</span>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-3 text-xs text-slate-400">
          {ZONES[league].map((z) => (
            <span key={z.label} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: z.color }} />{z.label}</span>
          ))}
          <span className="text-slate-500">· Zonen vereinfacht dargestellt</span>
        </div>
      )}
    </div>
  );
}
