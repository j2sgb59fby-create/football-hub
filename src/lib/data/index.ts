import "server-only";
import { TV_LISTINGS } from "../tv-listings";
import type { Match } from "../types";
import { demoProvider } from "./demo";
import { footballDataProvider } from "./football-data";
import type { DataProvider } from "./provider";

const demo: DataProvider = { source: "demo", ...demoProvider };

/** Wählt die Datenquelle anhand der Umgebungsvariablen. Standard: Demo. */
export function getProvider(): DataProvider {
  const wanted = process.env.FOOTBALL_DATA_PROVIDER;
  if (wanted === "football-data" && process.env.FOOTBALL_DATA_API_KEY) return withTv(footballDataProvider);
  return demo;
}

export const isDemo = () => getProvider().source === "demo";

// Bestätigte TV-Einträge aus src/lib/tv-listings.ts über die API-Daten legen.
function applyTv<T extends Match>(m: T): T {
  const entry = TV_LISTINGS[m.id];
  if (!entry) return m;
  return { ...m, tv: { status: "confirmed", broadcasts: entry.broadcasts, source: entry.source } };
}

function withTv(p: DataProvider): DataProvider {
  return {
    ...p,
    getMatchesByDate: async (d) => (await p.getMatchesByDate(d)).map(applyTv),
    getMatch: async (id) => {
      const m = await p.getMatch(id);
      return m ? applyTv(m) : null;
    },
    getLeagueMatches: async (c) => (await p.getLeagueMatches(c)).map(applyTv),
    getTeam: async (id) => {
      const t = await p.getTeam(id);
      return t ? { ...t, matches: t.matches.map(applyTv) } : null;
    },
  };
}

export type { DataProvider } from "./provider";
