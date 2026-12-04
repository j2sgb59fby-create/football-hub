import type { BroadcasterId, LeagueCode } from "./types";

export interface LeagueMeta {
  code: LeagueCode;
  name: string;
  shortName: string;
  country: string;
  flag: string;
  color: string;
  teamCount: number;
  slug: string;
}

export const LEAGUES: LeagueMeta[] = [
  { code: "BL1", name: "Bundesliga", shortName: "BL", country: "Deutschland", flag: "🇩🇪", color: "#e11d48", teamCount: 18, slug: "bundesliga" },
  { code: "PL", name: "Premier League", shortName: "PL", country: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", color: "#a855f7", teamCount: 20, slug: "premier-league" },
  { code: "PD", name: "La Liga", shortName: "LL", country: "Spanien", flag: "🇪🇸", color: "#f97316", teamCount: 20, slug: "la-liga" },
  { code: "SA", name: "Serie A", shortName: "SA", country: "Italien", flag: "🇮🇹", color: "#0ea5e9", teamCount: 20, slug: "serie-a" },
  { code: "FL1", name: "Ligue 1", shortName: "L1", country: "Frankreich", flag: "🇫🇷", color: "#22c55e", teamCount: 18, slug: "ligue-1" },
];

export const LEAGUE_CODES = LEAGUES.map((l) => l.code);

export function leagueByCode(code: string): LeagueMeta | undefined {
  return LEAGUES.find((l) => l.code === code);
}

export function leagueBySlug(slug: string): LeagueMeta | undefined {
  return LEAGUES.find((l) => l.slug === slug || l.code.toLowerCase() === slug.toLowerCase());
}

export interface BroadcasterMeta {
  id: BroadcasterId;
  name: string;
  bg: string;
  fg: string;
  type: "Pay-TV" | "Streaming" | "Free-TV";
}

export const BROADCASTERS: Record<BroadcasterId, BroadcasterMeta> = {
  sky: { id: "sky", name: "Sky", bg: "#0b2a6f", fg: "#ffffff", type: "Pay-TV" },
  dazn: { id: "dazn", name: "DAZN", bg: "#f8ff13", fg: "#0c161c", type: "Streaming" },
  prime: { id: "prime", name: "Prime Video", bg: "#1399ff", fg: "#ffffff", type: "Streaming" },
  rtl: { id: "rtl", name: "RTL", bg: "#ffffff", fg: "#111111", type: "Free-TV" },
  ard: { id: "ard", name: "ARD", bg: "#003480", fg: "#ffffff", type: "Free-TV" },
  zdf: { id: "zdf", name: "ZDF", bg: "#fa7d19", fg: "#ffffff", type: "Free-TV" },
  sat1: { id: "sat1", name: "Sat.1", bg: "#e30613", fg: "#ffffff", type: "Free-TV" },
  sport1: { id: "sport1", name: "Sport1", bg: "#0e1e3c", fg: "#ffffff", type: "Free-TV" },
  magenta: { id: "magenta", name: "MagentaTV", bg: "#e20074", fg: "#ffffff", type: "Streaming" },
  other: { id: "other", name: "Weitere", bg: "#374151", fg: "#ffffff", type: "Streaming" },
};
