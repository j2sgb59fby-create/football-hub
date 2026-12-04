// ANBINDUNG AN EINE ECHTE FUSSBALL-API: football-data.org (v4)
// Aktivierung über .env.local:
//   FOOTBALL_DATA_PROVIDER=football-data
//   FOOTBALL_DATA_API_KEY=<dein Schlüssel>
// Der kostenlose Tarif deckt Bundesliga (BL1), Premier League (PL), La Liga (PD),
// Serie A (SA) und Ligue 1 (FL1) ab: Spielpläne, Ergebnisse, Tabellen, Torschützen, Kader.
// Aufstellungen, Ereignisse und Statistiken sind nur in höheren Tarifen enthalten –
// fehlen sie, zeigt FOOTBALL HUB "nicht verfügbar" statt erfundener Werte.

import { LEAGUES, LEAGUE_CODES } from "../leagues";
import { addDays, berlinDateKey } from "../time";
import type {
  League,
  LeagueCode,
  Lineup,
  LineupPlayer,
  Match,
  MatchDetail,
  MatchEvent,
  MatchStatus,
  Player,
  Position,
  ScorerRow,
  StandingRow,
  Team,
} from "../types";
import type { DataProvider, PlayerListEntry, TeamDetail, PlayerDetail } from "./provider";

const BASE = "https://api.football-data.org/v4";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;

async function api(path: string, revalidate: number): Promise<Json> {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) throw new Error("FOOTBALL_DATA_API_KEY ist nicht gesetzt.");
  const res = await fetch(`${BASE}${path}`, {
    headers: { "X-Auth-Token": key },
    next: { revalidate },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`football-data.org antwortete mit ${res.status} für ${path}${res.status === 429 ? " (Anfragelimit erreicht – bitte kurz warten)" : ""}`);
  }
  return res.json();
}

const NEUTRAL: [string, string] = ["#1e293b", "#94a3b8"];

function mapPosition(pos: string | null | undefined): Position {
  const p = (pos ?? "").toLowerCase();
  if (p.includes("goal")) return "TW";
  if (p.includes("back") || p.includes("defen")) return "AB";
  if (p.includes("midfield")) return "MF";
  return "ST";
}

function mapStatus(s: string): MatchStatus {
  switch (s) {
    case "IN_PLAY":
    case "LIVE":
      return "LIVE";
    case "PAUSED":
      return "HALFTIME";
    case "FINISHED":
    case "AWARDED":
      return "FINISHED";
    case "POSTPONED":
    case "SUSPENDED":
      return "POSTPONED";
    case "CANCELLED":
      return "CANCELLED";
    default:
      return "SCHEDULED";
  }
}

function mapTeam(t: Json, league: LeagueCode): Team {
  return {
    id: `fd-${t.id}`,
    name: t.name ?? t.shortName ?? "Unbekannt",
    shortName: t.shortName ?? t.name ?? "?",
    tla: t.tla ?? (t.shortName ?? "???").slice(0, 3).toUpperCase(),
    league,
    crest: t.crest ?? null,
    colors: NEUTRAL,
    venue: t.venue ?? null,
    city: null,
    founded: t.founded ?? null,
    coach: t.coach?.name ?? null,
    formation: null,
  };
}

function mapMatch(m: Json): Match {
  const league = (m.competition?.code ?? "BL1") as LeagueCode;
  const status = mapStatus(m.status);
  const full = m.score?.fullTime ?? {};
  const half = m.score?.halfTime ?? {};
  const ref = (m.referees ?? []).find((r: Json) => r.type === "REFEREE");
  return {
    id: `fd-${m.id}`,
    league,
    matchday: m.matchday ?? null,
    kickoff: m.utcDate,
    status,
    minute: typeof m.minute === "number" ? m.minute : null,
    minuteExtra: typeof m.injuryTime === "number" ? m.injuryTime : null,
    homeTeam: mapTeam(m.homeTeam, league),
    awayTeam: mapTeam(m.awayTeam, league),
    score: { home: full.home ?? null, away: full.away ?? null },
    halftime: { home: half.home ?? null, away: half.away ?? null },
    venue: m.venue ?? null,
    referee: ref?.name ?? null,
    tv: { status: "unknown", broadcasts: [] },
  };
}

function mapLineup(t: Json): Lineup | null {
  if (!t?.lineup?.length) return null;
  const lp = (p: Json): LineupPlayer => ({ playerId: `fd-${p.id}`, name: p.name, shirtNumber: p.shirtNumber ?? null, position: mapPosition(p.position) });
  return { formation: t.formation ?? null, coach: t.coach?.name ?? null, startXI: t.lineup.map(lp), bench: (t.bench ?? []).map(lp) };
}

function mapEvents(m: Json): MatchEvent[] | null {
  if (!m.goals && !m.bookings && !m.substitutions) return null;
  const homeId = m.homeTeam?.id;
  const side = (teamId: number): "home" | "away" => (teamId === homeId ? "home" : "away");
  const ev: MatchEvent[] = [];
  for (const g of m.goals ?? []) {
    ev.push({
      minute: g.minute, extra: g.injuryTime ?? undefined,
      type: g.type === "OWN" ? "OWN_GOAL" : g.type === "PENALTY" ? "PENALTY" : "GOAL",
      side: side(g.team?.id), playerId: g.scorer ? `fd-${g.scorer.id}` : null, playerName: g.scorer?.name ?? "Unbekannt",
      assistId: g.assist ? `fd-${g.assist.id}` : null, assistName: g.assist?.name ?? null,
    });
  }
  for (const b of m.bookings ?? []) {
    ev.push({
      minute: b.minute, type: b.card === "RED" ? "RED" : b.card === "YELLOW_RED" ? "SECOND_YELLOW" : "YELLOW",
      side: side(b.team?.id), playerId: b.player ? `fd-${b.player.id}` : null, playerName: b.player?.name ?? "Unbekannt",
    });
  }
  for (const s of m.substitutions ?? []) {
    ev.push({
      minute: s.minute, type: "SUB", side: side(s.team?.id),
      playerId: s.playerOut ? `fd-${s.playerOut.id}` : null, playerName: s.playerOut?.name ?? "Unbekannt",
      assistId: s.playerIn ? `fd-${s.playerIn.id}` : null, assistName: s.playerIn?.name ?? null,
    });
  }
  return ev.sort((a, b) => a.minute - b.minute);
}

function mapPlayer(p: Json, teamId: string): Player {
  return {
    id: `fd-${p.id}`,
    name: p.name,
    firstName: p.firstName ?? undefined,
    lastName: p.lastName ?? undefined,
    teamId,
    position: mapPosition(p.position ?? p.section),
    detailedPosition: p.position ?? p.section ?? undefined,
    shirtNumber: p.shirtNumber ?? null,
    nationality: p.nationality ?? null,
    dateOfBirth: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : null,
  };
}

const rawId = (id: string) => id.replace(/^fd-/, "");

async function competitionTeams(code: LeagueCode): Promise<Json[]> {
  const data = await api(`/competitions/${code}/teams`, 86400);
  return data?.teams ?? [];
}

export const footballDataProvider: DataProvider = {
  source: "football-data",

  async getLeague(code) {
    const meta = LEAGUES.find((l) => l.code === code)!;
    const c = await api(`/competitions/${code}`, 3600);
    const season = c?.currentSeason;
    const startYear = season?.startDate ? Number(String(season.startDate).slice(0, 4)) : null;
    const league: League = {
      code, name: meta.name, shortName: meta.shortName, country: meta.country, flag: meta.flag, color: meta.color,
      teamCount: meta.teamCount,
      season: startYear ? `${startYear}/${String(startYear + 1).slice(2)}` : "–",
      currentMatchday: season?.currentMatchday ?? null,
      totalMatchdays: (meta.teamCount - 1) * 2,
    };
    return league;
  },

  async getMatchesByDate(dateKey) {
    // Zeitfenster um einen Tag erweitern, damit die Berliner Zeitzone korrekt abgedeckt ist
    const data = await api(
      `/matches?competitions=${LEAGUE_CODES.join(",")}&dateFrom=${addDays(dateKey, -1)}&dateTo=${addDays(dateKey, 1)}`,
      30,
    );
    return (data?.matches ?? []).map(mapMatch).filter((m: Match) => berlinDateKey(new Date(m.kickoff)) === dateKey);
  },

  async getMatch(id) {
    const m = await api(`/matches/${rawId(id)}`, 30);
    if (!m) return null;
    const base = mapMatch(m);
    const home = mapLineup(m.homeTeam);
    const away = mapLineup(m.awayTeam);
    const detail: MatchDetail = {
      ...base,
      events: mapEvents(m),
      lineups: home && away ? { home, away } : null,
      stats: null, // Spielstatistiken liefert der Tarif nicht – hier eine weitere Quelle anbinden
    };
    return detail;
  },

  async getLeagueMatches(code) {
    const data = await api(`/competitions/${code}/matches`, 120);
    return (data?.matches ?? []).map(mapMatch);
  },

  async getStandings(code) {
    const data = await api(`/competitions/${code}/standings`, 300);
    const total = (data?.standings ?? []).find((s: Json) => s.type === "TOTAL");
    return (total?.table ?? []).map(
      (r: Json): StandingRow => ({
        position: r.position,
        team: mapTeam(r.team, code),
        played: r.playedGames,
        won: r.won,
        draw: r.draw,
        lost: r.lost,
        goalsFor: r.goalsFor,
        goalsAgainst: r.goalsAgainst,
        goalDifference: r.goalDifference,
        points: r.points,
        form: (r.form ?? "").split(/[,\s]+/).filter(Boolean).map((x: string) => (x === "W" ? "W" : x === "L" ? "L" : "D")),
      }),
    );
  },

  async getScorers(code, limit = 30) {
    const data = await api(`/competitions/${code}/scorers?limit=${limit}`, 600);
    let rank = 0;
    let last = -1;
    return (data?.scorers ?? []).map((s: Json, i: number): ScorerRow => {
      if (s.goals !== last) {
        rank = i + 1;
        last = s.goals;
      }
      const team = mapTeam(s.team, code);
      return {
        rank, player: mapPlayer(s.player, team.id), team,
        goals: s.goals ?? 0, assists: s.assists ?? 0, penalties: s.penalties ?? 0, appearances: s.playedMatches ?? 0,
      };
    });
  },

  async getTeams(code) {
    const codes = code ? [code] : (LEAGUE_CODES as LeagueCode[]);
    const lists = await Promise.all(codes.map(async (c) => (await competitionTeams(c)).map((t) => mapTeam(t, c))));
    return lists.flat().sort((a, b) => a.name.localeCompare(b.name, "de"));
  },

  async getTeam(id) {
    const t = await api(`/teams/${rawId(id)}`, 86400);
    if (!t) return null;
    const code = ((t.runningCompetitions ?? []).map((c: Json) => c.code).find((c: string) => LEAGUE_CODES.includes(c as LeagueCode)) ?? "BL1") as LeagueCode;
    const team = mapTeam(t, code);
    const m = await api(`/teams/${rawId(id)}/matches?competitions=${code}`, 300);
    const detail: TeamDetail = {
      team,
      squad: (t.squad ?? []).map((p: Json) => ({ player: mapPlayer(p, team.id), stats: null })),
      matches: (m?.matches ?? []).map(mapMatch),
    };
    return detail;
  },

  async getPlayers() {
    const out: PlayerListEntry[] = [];
    for (const code of LEAGUE_CODES as LeagueCode[]) {
      for (const t of await competitionTeams(code)) {
        const team = mapTeam(t, code);
        for (const p of t.squad ?? []) out.push({ player: mapPlayer(p, team.id), team, stats: null });
      }
    }
    return out;
  },

  async getPlayer(id) {
    const p = await api(`/persons/${rawId(id)}`, 86400);
    if (!p) return null;
    const ct = p.currentTeam;
    const code = ((ct?.runningCompetitions ?? []).map((c: Json) => c.code).find((c: string) => LEAGUE_CODES.includes(c as LeagueCode)) ?? "BL1") as LeagueCode;
    const team = ct ? mapTeam(ct, code) : null;
    const detail: PlayerDetail = {
      player: { ...mapPlayer(p, team?.id ?? ""), shirtNumber: p.shirtNumber ?? ct?.contract?.shirtNumber ?? null },
      team,
      stats: null,
      recent: [],
    };
    return detail;
  },
};
