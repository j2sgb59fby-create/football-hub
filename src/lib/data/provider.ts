import type {
  DataSource,
  League,
  LeagueCode,
  Match,
  MatchDetail,
  Player,
  PlayerSeasonStats,
  ScorerRow,
  StandingRow,
  Team,
} from "../types";

export interface PlayerListEntry {
  player: Player;
  team: Team;
  stats: PlayerSeasonStats | null; // null = Quelle liefert keine Spielerstatistik
}

export interface TeamDetail {
  team: Team;
  squad: { player: Player; stats: PlayerSeasonStats | null }[];
  matches: Match[];
}

export interface PlayerRecentMatch {
  match: Match;
  involvement: "Startelf" | "Eingewechselt" | "Nicht eingesetzt";
  goals: number;
  assists: number;
  yellow: boolean;
  red: boolean;
}

export interface PlayerDetail {
  player: Player;
  team: Team | null;
  stats: PlayerSeasonStats | null;
  recent: PlayerRecentMatch[];
}

/** Schnittstelle, die jede Datenquelle (Demo, football-data.org, API-Football …) erfüllt. */
export interface DataProvider {
  source: DataSource;
  getLeague(code: LeagueCode): Promise<League>;
  getMatchesByDate(dateKey: string): Promise<Match[]>;
  getMatch(id: string): Promise<MatchDetail | null>;
  getLeagueMatches(code: LeagueCode): Promise<Match[]>;
  getStandings(code: LeagueCode): Promise<StandingRow[]>;
  getScorers(code: LeagueCode, limit?: number): Promise<ScorerRow[]>;
  getTeams(code?: LeagueCode): Promise<Team[]>;
  getTeam(id: string): Promise<TeamDetail | null>;
  getPlayers(): Promise<PlayerListEntry[]>;
  getPlayer(id: string): Promise<PlayerDetail | null>;
}
