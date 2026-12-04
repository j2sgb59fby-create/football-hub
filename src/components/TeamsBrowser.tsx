"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LEAGUES } from "@/lib/leagues";
import type { Team } from "@/lib/types";
import { IconSearch } from "./icons";
import { Crest } from "./ui";

export function TeamsBrowser({ teams, initialQuery = "", initialLeague = "alle" }: { teams: Team[]; initialQuery?: string; initialLeague?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [league, setLeague] = useState(initialLeague);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return teams.filter(
      (t) =>
        (league === "alle" || t.league === league) &&
        (!s || t.name.toLowerCase().includes(s) || t.shortName.toLowerCase().includes(s) || t.tla.toLowerCase().includes(s) || (t.city ?? "").toLowerCase().includes(s)),
    );
  }, [teams, q, league]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 focus-within:border-accent">
        <IconSearch className="text-slate-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Verein, Kürzel oder Stadt suchen…"
          className="h-12 w-full bg-transparent text-[16px] text-white placeholder:text-slate-500 focus:outline-none"
          aria-label="Teams durchsuchen"
        />
        {q && <button onClick={() => setQ("")} className="min-h-10 px-2 text-sm text-slate-400">Löschen</button>}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {[{ code: "alle", name: "Alle Ligen", color: "#3b82f6" }, ...LEAGUES].map((l) => (
          <button
            key={l.code}
            onClick={() => setLeague(l.code)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${league === l.code ? "border-accent bg-accent text-white" : "border-line bg-surface-2 text-slate-300 hover:text-white"}`}
          >
            {l.code !== "alle" && <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />}
            {l.name}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-400">{filtered.length} Vereine</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => {
          const l = LEAGUES.find((x) => x.code === t.league)!;
          return (
            <Link key={t.id} href={`/teams/${t.id}`} className="card flex min-h-[76px] items-center gap-3 p-3 transition hover:border-accent/60">
              <Crest team={t} size={44} />
              <div className="min-w-0">
                <p className="truncate font-bold text-white">{t.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: l.color }} />
                  {l.name}
                  {t.city ? ` · ${t.city}` : ""}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
      {filtered.length === 0 && <p className="py-10 text-center text-slate-400">Kein Verein gefunden.</p>}
    </div>
  );
}
