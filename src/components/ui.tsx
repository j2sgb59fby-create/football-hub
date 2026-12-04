import Link from "next/link";
import { BROADCASTERS, leagueByCode } from "@/lib/leagues";
import type { LeagueCode, Match, Team, TvInfo } from "@/lib/types";
import { IconInfo } from "./icons";

// ---------------------------------------------------------------------------
// Vereinswappen: echtes Logo (API) oder generiertes Platzhalter-Wappen
// ---------------------------------------------------------------------------
export function Crest({ team, size = 28, className = "" }: { team: Pick<Team, "crest" | "colors" | "tla" | "name">; size?: number; className?: string }) {
  if (team.crest) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={team.crest} alt={`Wappen ${team.name}`} width={size} height={size} className={`shrink-0 object-contain ${className}`} style={{ width: size, height: size }} loading="lazy" />;
  }
  const [c1, c2] = team.colors;
  const id = `g-${team.tla}-${c1.slice(1)}-${c2.slice(1)}`;
  return (
    <svg width={size} height={size} viewBox="0 0 40 44" className={`shrink-0 ${className}`} role="img" aria-label={`Wappen ${team.name} (Platzhalter)`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="0.5" stopColor={c1} />
          <stop offset="0.5" stopColor={c2} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <path d="M20 2 4 7v13c0 11 7 18 16 22 9-4 16-11 16-22V7z" fill={`url(#${id})`} stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <text x="20" y="26" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" stroke="rgba(0,0,0,.55)" strokeWidth="2.4" paintOrder="stroke" fontFamily="system-ui, sans-serif">
        {team.tla.slice(0, 3)}
      </text>
    </svg>
  );
}

export function LeagueLogo({ code, size = 24 }: { code: LeagueCode; size?: number }) {
  const l = leagueByCode(code)!;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg font-black text-white"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${l.color}, ${l.color}99)`, fontSize: size * 0.38 }}
      aria-hidden
    >
      {l.shortName}
    </span>
  );
}

// ---------------------------------------------------------------------------
// TV-Sender
// ---------------------------------------------------------------------------
export function TvBadges({ tv, compact = false }: { tv: TvInfo; compact?: boolean }) {
  if (tv.status === "unknown" || tv.broadcasts.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-600 px-1.5 py-0.5 text-[11px] font-medium text-slate-400" title="Für dieses Spiel liegt keine bestätigte TV-Information vor.">
        {compact ? "TV ?" : "Sender unbekannt"}
      </span>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {tv.broadcasts.map((b) => {
        const meta = BROADCASTERS[b.channel];
        return (
          <span key={b.channel} className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-bold tracking-tight" style={{ background: meta.bg, color: meta.fg }} title={b.note ?? meta.name}>
            {meta.name}
          </span>
        );
      })}
      {tv.status === "demo" && (
        <span className="rounded bg-amber-500/15 px-1 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300" title="Fiktive Beispielzuordnung im Demo-Modus – keine echte Übertragung.">
          Demo
        </span>
      )}
      {tv.status === "confirmed" && !compact && <span className="text-[10px] font-semibold text-emerald-400">✓ bestätigt</span>}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Status / Live-Minute
// ---------------------------------------------------------------------------
export function minuteLabel(m: Pick<Match, "minute" | "minuteExtra">) {
  if (m.minute == null) return "";
  return m.minuteExtra ? `${m.minute}+${m.minuteExtra}'` : `${m.minute}'`;
}

export function LiveBadge({ match }: { match: Match }) {
  if (match.status === "HALFTIME")
    return <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">HZ</span>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-red-500/15 px-2 py-0.5 text-xs font-bold text-red-400">
      <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
      {match.minute != null ? minuteLabel(match) : "LIVE"}
    </span>
  );
}

export const isLive = (m: Match) => m.status === "LIVE" || m.status === "HALFTIME";

// ---------------------------------------------------------------------------
// Diverses
// ---------------------------------------------------------------------------
export function Chip({ href, active, children, count }: { href: string; active?: boolean; children: React.ReactNode; count?: number }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
        active ? "border-accent bg-accent text-white shadow-[0_0_0_3px_rgba(59,130,246,.18)]" : "border-line bg-surface-2 text-slate-300 hover:border-slate-500 hover:text-white"
      }`}
    >
      {children}
      {count !== undefined && <span className={`tabular rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-white/5 text-slate-400"}`}>{count}</span>}
    </Link>
  );
}

export function Tabs({ items }: { items: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto border-b border-line px-1">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          scroll={false}
          className={`relative min-h-11 shrink-0 px-4 py-3 text-sm font-semibold transition ${t.active ? "text-white" : "text-slate-400 hover:text-slate-200"}`}
        >
          {t.label}
          {t.active && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" />}
        </Link>
      ))}
    </nav>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold tracking-tight text-white">{children}</h2>
      {right}
    </div>
  );
}

export function Empty({ title, text }: { title: string; text?: string }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-3 text-slate-400">
        <IconInfo />
      </div>
      <p className="font-semibold text-white">{title}</p>
      {text && <p className="max-w-md text-sm text-slate-400">{text}</p>}
    </div>
  );
}

export function Unavailable({ what }: { what: string }) {
  return (
    <Empty
      title={`${what} nicht verfügbar`}
      text="Die verbundene Datenquelle liefert diese Angaben (noch) nicht. FOOTBALL HUB zeigt deshalb bewusst keine geschätzten oder erfundenen Werte an."
    />
  );
}

export function FormPill({ r }: { r: "W" | "D" | "L" }) {
  const map = { W: ["S", "bg-win"], D: ["U", "bg-draw"], L: ["N", "bg-loss"] } as const;
  return (
    <span className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold text-white ${map[r][1]}`} title={r === "W" ? "Sieg" : r === "D" ? "Unentschieden" : "Niederlage"}>
      {map[r][0]}
    </span>
  );
}

export function PositionBadge({ pos }: { pos: string }) {
  const colors: Record<string, string> = {
    TW: "bg-amber-500/15 text-amber-300",
    AB: "bg-sky-500/15 text-sky-300",
    MF: "bg-emerald-500/15 text-emerald-300",
    ST: "bg-rose-500/15 text-rose-300",
  };
  return <span className={`inline-flex min-w-8 justify-center rounded-md px-1.5 py-0.5 text-[11px] font-bold ${colors[pos] ?? "bg-slate-500/15 text-slate-300"}`}>{pos}</span>;
}

export const POSITION_LABEL: Record<string, string> = { TW: "Torhüter", AB: "Abwehr", MF: "Mittelfeld", ST: "Angriff" };
