// Zentrale Datentypen von FOOTBALL HUB.
// Jeder Datenanbieter (Demo oder echte API) bildet seine Antworten auf diese Typen ab.

export type LeagueCode = "BL1" | "PL" | "PD" | "SA" | "FL1";

export type DataSource = "demo" | "football-data";

export interface League {
  code: LeagueCode;
  name: string;
  shortName: string;
  country: string;
  flag: string;
  color: string; // Akzentfarbe der Liga
  teamCount: number;
  season: string;
  currentMatchday: number | null;
  totalMatchdays: number;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  tla: string; // Drei-Buchstaben-Kürzel
  league: LeagueCode;
  crest: string | null; // URL zu einem Logo (echte API) – sonst null
  colors: [string, string];
  venue: string | null;
  city: string | null;
  founded: number | null;
  coach: string | null;
  formation: string | null;
}

export type Position = "TW" | "AB" | "MF" | "ST";

export interface Player {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  teamId: string;
  position: Position;
  detailedPosition?: string;
  shirtNumber: number | null;
  nationality: string | null;
  dateOfBirth: string | null;
  height?: number | null;
  foot?: "links" | "rechts" | "beidfüßig" | null;
}

export interface PlayerSeasonStats {
  appearances: number;
  starts: number;
  minutes: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
}

export type MatchStatus =
  | "SCHEDULED"
  | "LIVE"
  | "HALFTIME"
  | "FINISHED"
  | "POSTPONED"
  | "CANCELLED";

export type EventType = "GOAL" | "OWN_GOAL" | "PENALTY" | "YELLOW" | "SECOND_YELLOW" | "RED" | "SUB";

export interface MatchEvent {
  minute: number;
  extra?: number;
  type: EventType;
  side: "home" | "away";
  playerId: string | null;
  playerName: string;
  assistName?: string | null; // Bei Toren: Vorlage; bei Wechsel: eingewechselter Spieler
  assistId?: string | null;
}

export interface LineupPlayer {
  playerId: string;
  name: string;
  shirtNumber: number | null;
  position: Position;
  // Position auf dem Spielfeld in Prozent (x = Breite 0–100, y = 0 eigenes Tor … 100 gegnerisches Tor)
  x?: number;
  y?: number;
}

export interface Lineup {
  formation: string | null;
  coach: string | null;
  startXI: LineupPlayer[];
  bench: LineupPlayer[];
}

export interface MatchStats {
  possession: [number, number];
  shots: [number, number];
  shotsOnTarget: [number, number];
  xg: [number, number];
  corners: [number, number];
  fouls: [number, number];
  offsides: [number, number];
  passes: [number, number];
  passAccuracy: [number, number];
  yellowCards: [number, number];
  redCards: [number, number];
}

export interface Broadcast {
  channel: BroadcasterId;
  note?: string;
}

export type BroadcasterId =
  | "sky"
  | "dazn"
  | "prime"
  | "rtl"
  | "ard"
  | "zdf"
  | "sat1"
  | "sport1"
  | "magenta"
  | "other";

export interface TvInfo {
  // "confirmed" = aus gepflegter Quelle; "demo" = fiktive Beispielzuordnung; "unknown" = keine Angabe
  status: "confirmed" | "demo" | "unknown";
  broadcasts: Broadcast[];
  source?: string;
}

export interface Match {
  id: string;
  league: LeagueCode;
  matchday: number | null;
  kickoff: string; // ISO-Zeitstempel (UTC)
  status: MatchStatus;
  minute: number | null;
  minuteExtra?: number | null; // Nachspielzeit, z. B. 45+2
  homeTeam: Team;
  awayTeam: Team;
  score: { home: number | null; away: number | null };
  halftime: { home: number | null; away: number | null };
  venue: string | null;
  referee: string | null;
  tv: TvInfo;
}

export interface MatchDetail extends Match {
  events: MatchEvent[] | null; // null = von der Quelle nicht geliefert
  lineups: { home: Lineup; away: Lineup } | null;
  stats: MatchStats | null;
}

export interface StandingRow {
  position: number;
  team: Team;
  played: number;
  won: number;
  draw: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: ("W" | "D" | "L")[];
}

export interface ScorerRow {
  rank: number;
  player: Player;
  team: Team;
  goals: number;
  assists: number;
  penalties: number;
  appearances: number;
}

export interface WithSource<T> {
  data: T;
  source: DataSource;
}
