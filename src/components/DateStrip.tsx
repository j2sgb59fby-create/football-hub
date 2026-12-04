import Link from "next/link";
import { addDays, berlinDateKey, formatDateKey } from "@/lib/time";
import { IconChevronLeft, IconChevronRight } from "./icons";

/** Datumsauswahl (±3 Tage). buildHref erzeugt den Link für ein Datum. */
export function DateStrip({ selected, buildHref }: { selected: string; buildHref: (date: string) => string }) {
  const today = berlinDateKey();
  const days = [-3, -2, -1, 0, 1, 2, 3].map((d) => addDays(selected, d));
  return (
    <div className="flex items-center gap-2">
      <Link href={buildHref(addDays(selected, -1))} scroll={false} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-slate-300 hover:text-white" aria-label="Vorheriger Tag">
        <IconChevronLeft />
      </Link>
      <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
        {days.map((d) => {
          const active = d === selected;
          const isToday = d === today;
          return (
            <Link
              key={d}
              href={buildHref(d)}
              scroll={false}
              className={`flex min-h-14 min-w-[68px] flex-1 flex-col items-center justify-center rounded-xl border text-xs transition ${
                active ? "border-accent bg-accent text-white" : "border-line bg-surface-2 text-slate-400 hover:text-white"
              }`}
            >
              <span className="font-semibold uppercase tracking-wide">{isToday ? "Heute" : formatDateKey(d, { weekday: "short" })}</span>
              <span className={`tabular text-sm font-bold ${active ? "text-white" : "text-slate-200"}`}>{formatDateKey(d, { day: "2-digit", month: "2-digit" })}</span>
            </Link>
          );
        })}
      </div>
      <Link href={buildHref(addDays(selected, 1))} scroll={false} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-slate-300 hover:text-white" aria-label="Nächster Tag">
        <IconChevronRight />
      </Link>
    </div>
  );
}
