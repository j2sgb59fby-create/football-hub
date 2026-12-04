"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LEAGUES } from "@/lib/leagues";
import { IconSearch } from "./icons";

const selectCls = "h-11 rounded-xl border border-line bg-surface-2 px-3 text-[16px] text-white focus:border-accent focus:outline-none md:text-sm";

export function PlayerFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [pending, start] = useTransition();
  const first = useRef(true);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && value !== "alle") next.set(key, value);
    else next.delete(key);
    next.delete("seite");
    start(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => update("q", q.trim()), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 focus-within:border-accent">
        <IconSearch className="text-slate-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Spielername suchen…" className="h-12 w-full bg-transparent text-[16px] text-white placeholder:text-slate-500 focus:outline-none" aria-label="Spieler suchen" />
        {pending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <select className={selectCls} value={params.get("liga") ?? "alle"} onChange={(e) => update("liga", e.target.value)} aria-label="Liga">
          <option value="alle">Alle Ligen</option>
          {LEAGUES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
        <select className={selectCls} value={params.get("pos") ?? "alle"} onChange={(e) => update("pos", e.target.value)} aria-label="Position">
          <option value="alle">Alle Positionen</option>
          <option value="TW">Torhüter</option>
          <option value="AB">Abwehr</option>
          <option value="MF">Mittelfeld</option>
          <option value="ST">Angriff</option>
        </select>
        <select className={selectCls} value={params.get("sort") ?? "tore"} onChange={(e) => update("sort", e.target.value)} aria-label="Sortierung">
          <option value="tore">Sortiert nach Toren</option>
          <option value="vorlagen">Sortiert nach Vorlagen</option>
          <option value="einsaetze">Sortiert nach Einsätzen</option>
          <option value="name">Sortiert nach Name</option>
        </select>
      </div>
    </div>
  );
}
