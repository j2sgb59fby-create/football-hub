// DEMO-DATENANBIETER
// Erzeugt eine komplette, in sich stimmige FIKTIVE Saison (Vereine, Kader, Spielplan,
// Ergebnisse, Aufstellungen, Ereignisse, Statistiken). Nichts davon sind echte Daten.
// Die Ergebnisse sind deterministisch (gleiche Spiel-ID -> gleiches Ergebnis),
// der Live-Status wird aus der aktuellen Uhrzeit abgeleitet.

import { LEAGUES } from "../leagues";
import { addDays, berlinDateKey, berlinToUtc } from "../time";
import type {
  BroadcasterId,
  League,
  LeagueCode,
  Lineup,
  LineupPlayer,
  Match,
  MatchDetail,
  MatchEvent,
  MatchStats,
  Player,
  PlayerSeasonStats,
  Position,
  ScorerRow,
  StandingRow,
  Team,
  TvInfo,
} from "../types";
import { DEMO_TEAMS, INT_NATIONALITIES, LEAGUE_NATION, NAMES, venueName } from "./demo-catalog";
import { Rng } from "./random";

// ---------------------------------------------------------------------------
// Rollen & Formationen
// ---------------------------------------------------------------------------

type Role = "TW" | "IV" | "LV" | "RV" | "ZDM" | "ZM" | "ZOM" | "LM" | "RM" | "LA" | "RA" | "MS";

const ROLE_CATEGORY: Record<Role, Position> = {
  TW: "TW", IV: "AB", LV: "AB", RV: "AB", ZDM: "MF", ZM: "MF", ZOM: "MF", LM: "MF", RM: "MF", LA: "ST", RA: "ST", MS: "ST",
};

const ROLE_LABEL: Record<Role, string> = {
  TW: "Torwart", IV: "Innenverteidiger", LV: "Linker Verteidiger", RV: "Rechter Verteidiger", ZDM: "Defensives Mittelfeld",
  ZM: "Zentrales Mittelfeld", ZOM: "Offensives Mittelfeld", LM: "Linkes Mittelfeld", RM: "Rechtes Mittelfeld",
  LA: "Linksaußen", RA: "Rechtsaußen", MS: "Mittelstürmer",
};

type Slot = { role: Role; x: number; y: number };

const BACK4: Slot[] = [
  { role: "LV", x: 14, y: 26 }, { role: "IV", x: 37, y: 21 }, { role: "IV", x: 63, y: 21 }, { role: "RV", x: 86, y: 26 },
];
const BACK3: Slot[] = [{ role: "IV", x: 26, y: 22 }, { role: "IV", x: 50, y: 19 }, { role: "IV", x: 74, y: 22 }];
const GK: Slot = { role: "TW", x: 50, y: 5 };

const FORMATIONS: Record<string, Slot[]> = {
  "4-3-3": [GK, ...BACK4, { role: "ZM", x: 28, y: 48 }, { role: "ZDM", x: 50, y: 41 }, { role: "ZM", x: 72, y: 48 },
    { role: "LA", x: 17, y: 74 }, { role: "MS", x: 50, y: 81 }, { role: "RA", x: 83, y: 74 }],
  "4-2-3-1": [GK, ...BACK4, { role: "ZDM", x: 36, y: 42 }, { role: "ZDM", x: 64, y: 42 },
    { role: "LM", x: 17, y: 63 }, { role: "ZOM", x: 50, y: 62 }, { role: "RM", x: 83, y: 63 }, { role: "MS", x: 50, y: 82 }],
  "4-4-2": [GK, ...BACK4, { role: "LM", x: 14, y: 52 }, { role: "ZM", x: 38, y: 47 }, { role: "ZM", x: 62, y: 47 },
    { role: "RM", x: 86, y: 52 }, { role: "MS", x: 37, y: 80 }, { role: "MS", x: 63, y: 80 }],
  "3-5-2": [GK, ...BACK3, { role: "LM", x: 10, y: 53 }, { role: "ZM", x: 32, y: 49 }, { role: "ZDM", x: 50, y: 40 },
    { role: "ZM", x: 68, y: 49 }, { role: "RM", x: 90, y: 53 }, { role: "MS", x: 38, y: 80 }, { role: "MS", x: 62, y: 80 }],
  "3-4-3": [GK, ...BACK3, { role: "LM", x: 12, y: 50 }, { role: "ZM", x: 38, y: 45 }, { role: "ZM", x: 62, y: 45 },
    { role: "RM", x: 88, y: 50 }, { role: "LA", x: 20, y: 76 }, { role: "MS", x: 50, y: 82 }, { role: "RA", x: 80, y: 76 }],
  "4-1-4-1": [GK, ...BACK4, { role: "ZDM", x: 50, y: 38 }, { role: "LM", x: 15, y: 59 }, { role: "ZM", x: 38, y: 55 },
    { role: "ZM", x: 62, y: 55 }, { role: "RM", x: 85, y: 59 }, { role: "MS", x: 50, y: 82 }],
};
const FORMATION_KEYS = Object.keys(FORMATIONS);

const SQUAD_TEMPLATE: Role[] = ["TW", "TW", "TW", "IV", "IV", "IV", "IV", "LV", "LV", "RV", "RV", "ZDM", "ZDM", "ZM", "ZM", "ZM", "ZOM", "ZOM", "LM", "RM", "LA", "RA", "MS", "MS"];

const PREFERRED_NUMBERS: Record<Role, number[]> = {
  TW: [1, 12, 30], IV: [4, 5, 15, 23, 2, 3], LV: [3, 22, 18], RV: [2, 24, 20], ZDM: [6, 16, 8], ZM: [8, 14, 16, 18],
  ZOM: [10, 7, 17], LM: [11, 19, 27], RM: [7, 17, 21], LA: [11, 7, 19], RA: [7, 11, 21], MS: [9, 19, 29, 33],
};

// ---------------------------------------------------------------------------
// Spielplan-Konfiguration (Anstoßzeiten in deutscher Zeit, Tagesversatz relativ zum Spieltag)
// ---------------------------------------------------------------------------

type KickoffSlot = { d: number; t: string; tv: BroadcasterId | null };

const SLOTS: Record<LeagueCode, KickoffSlot[]> = {
  BL1: [
    { d: -1, t: "20:30", tv: "dazn" }, { d: 0, t: "15:30", tv: "sky" }, { d: 0, t: "15:30", tv: "sky" }, { d: 0, t: "15:30", tv: "sky" },
    { d: 0, t: "15:30", tv: "sky" }, { d: 0, t: "15:30", tv: "sky" }, { d: 0, t: "18:30", tv: "sky" }, { d: 1, t: "15:30", tv: "dazn" },
    { d: 1, t: "17:30", tv: "dazn" },
  ],
  PL: [
    { d: 0, t: "13:30", tv: "sky" }, { d: 0, t: "16:00", tv: null }, { d: 0, t: "16:00", tv: null }, { d: 0, t: "16:00", tv: null },
    { d: 0, t: "16:00", tv: null }, { d: 0, t: "18:30", tv: "sky" }, { d: 1, t: "15:00", tv: "sky" }, { d: 1, t: "15:00", tv: null },
    { d: 1, t: "17:30", tv: "sky" }, { d: -1, t: "21:00", tv: "sky" },
  ],
  PD: [
    { d: -1, t: "21:00", tv: "dazn" }, { d: 0, t: "14:00", tv: "dazn" }, { d: 0, t: "16:15", tv: "dazn" }, { d: 0, t: "18:30", tv: "dazn" },
    { d: 0, t: "21:00", tv: "dazn" }, { d: 1, t: "14:00", tv: "dazn" }, { d: 1, t: "16:15", tv: "dazn" }, { d: 1, t: "18:30", tv: "dazn" },
    { d: 1, t: "21:00", tv: "dazn" }, { d: 2, t: "21:00", tv: null },
  ],
  SA: [
    { d: 0, t: "12:30", tv: "dazn" }, { d: 0, t: "15:00", tv: "dazn" }, { d: 0, t: "18:00", tv: "dazn" }, { d: 0, t: "20:45", tv: "dazn" },
    { d: -1, t: "20:45", tv: "dazn" }, { d: 1, t: "12:30", tv: "dazn" }, { d: 1, t: "15:00", tv: null }, { d: 1, t: "18:00", tv: "dazn" },
    { d: 1, t: "20:45", tv: "dazn" }, { d: 2, t: "20:45", tv: null },
  ],
  FL1: [
    { d: -1, t: "20:45", tv: null }, { d: 0, t: "13:00", tv: null }, { d: 0, t: "17:00", tv: null }, { d: 0, t: "19:00", tv: null },
    { d: 0, t: "21:05", tv: null }, { d: 1, t: "15:00", tv: null }, { d: 1, t: "17:15", tv: null }, { d: 1, t: "17:15", tv: null },
    { d: 1, t: "20:45", tv: null },
  ],
};

const CURRENT_MATCHDAY: Record<LeagueCode, number> = { BL1: 13, PL: 15, PD: 15, SA: 14, FL1: 14 };
const SEASON = "2026/27";

// ---------------------------------------------------------------------------
// Welt aufbauen (Vereine, Kader, Spielpaarungen) – einmalig
// ---------------------------------------------------------------------------

interface DemoPlayer extends Player {
  role: Role;
  rating: number;
}
interface DemoTeam extends Team {
  rating: number;
  squad: DemoPlayer[];
}
interface Fixture {
  id: string;
  league: LeagueCode;
  round: number; // 1-basiert
  index: number;
  homeId: string;
  awayId: string;
}

interface World {
  teams: Map<string, DemoTeam>;
  players: Map<string, DemoPlayer>;
  fixtures: Fixture[];
  fixturesById: Map<string, Fixture>;
}

let WORLD: World | null = null;

function buildWorld(): World {
  const teams = new Map<string, DemoTeam>();
  const players = new Map<string, DemoPlayer>();
  const fixtures: Fixture[] = [];
  const usedNames = new Set<string>();

  for (const league of LEAGUES) {
    const defs = DEMO_TEAMS[league.code];
    const nation = LEAGUE_NATION[league.code];
    const lr = new Rng(`league-${league.code}`);

    defs.forEach((def, i) => {
      const id = `${league.code.toLowerCase()}-${def.tla.toLowerCase()}`;
      const r = new Rng(id);
      const coachSet = NAMES[nation];
      const team: DemoTeam = {
        id,
        name: def.name,
        shortName: def.short,
        tla: def.tla,
        league: league.code,
        crest: null,
        colors: def.colors,
        venue: venueName(league.code, def.city, i),
        city: def.city,
        founded: r.int(1880, 1965),
        coach: `${r.pick(coachSet.first)} ${r.pick(coachSet.last)}`,
        formation: r.pick(FORMATION_KEYS),
        rating: 86 - i * 1.15 + r.next() * 6,
        squad: [],
      };

      const usedNumbers = new Set<number>();
      SQUAD_TEMPLATE.forEach((role, n) => {
        const isHome = r.chance(0.6);
        // Ausländische Spieler: internationaler Namenspool oder eine der anderen Ligen-Nationen
        const foreignKey = r.chance(0.55) ? "INT" : r.pick(Object.keys(LEAGUE_NATION).map((c) => LEAGUE_NATION[c as LeagueCode]).filter((k) => k !== nation));
        const set = isHome ? NAMES[nation] : NAMES[foreignKey];
        let first = "";
        let last = "";
        for (let tries = 0; tries < 80; tries++) {
          first = r.pick(set.first);
          last = r.pick(set.last);
          if (!usedNames.has(`${first} ${last}`)) break;
        }
        usedNames.add(`${first} ${last}`);
        let num = PREFERRED_NUMBERS[role].find((x) => !usedNumbers.has(x));
        while (num === undefined || usedNumbers.has(num)) num = r.int(2, 44);
        usedNumbers.add(num);
        const ageYears = r.int(18, 34);
        const p: DemoPlayer = {
          id: `${id}-p${n + 1}`,
          name: `${first} ${last}`,
          firstName: first,
          lastName: last,
          teamId: id,
          position: ROLE_CATEGORY[role],
          detailedPosition: ROLE_LABEL[role],
          shirtNumber: num,
          nationality: set === NAMES.INT ? r.pick(INT_NATIONALITIES) : set.nationality,
          dateOfBirth: `${2026 - ageYears - 1}-${String(r.int(1, 12)).padStart(2, "0")}-${String(r.int(1, 28)).padStart(2, "0")}`,
          height: role === "TW" ? r.int(186, 198) : role === "IV" ? r.int(182, 195) : r.int(168, 188),
          foot: role === "LV" || role === "LM" || role === "LA" ? (r.chance(0.8) ? "links" : "beidfüßig") : r.chance(0.8) ? "rechts" : r.chance(0.5) ? "links" : "beidfüßig",
          role,
          // Torhüter 3 ist meist Ersatz; erste Rolle je Position ist meist Stammspieler
          rating: role === "TW" ? (n === 0 ? 85 : n === 1 ? 72 : 62) + r.next() * 5 : 60 + r.next() * 25,
        };
        team.squad.push(p);
        players.set(p.id, p);
      });
      teams.set(id, team);
    });

    // Doppelrunde nach dem Rundenturnier-Verfahren (Circle Method)
    const ids = lr.shuffle(defs.map((d) => `${league.code.toLowerCase()}-${d.tla.toLowerCase()}`));
    const n = ids.length;
    const rounds: [string, string][][] = [];
    const arr = [...ids];
    for (let r = 0; r < n - 1; r++) {
      const pairs: [string, string][] = [];
      for (let i = 0; i < n / 2; i++) {
        const a = arr[i];
        const b = arr[n - 1 - i];
        pairs.push(r % 2 === 0 ? [a, b] : [b, a]);
      }
      rounds.push(pairs);
      arr.splice(1, 0, arr.pop()!);
    }
    const second = rounds.map((pairs) => pairs.map(([a, b]) => [b, a] as [string, string]));
    [...rounds, ...second].forEach((pairs, ri) => {
      const shuffled = new Rng(`${league.code}-r${ri}`).shuffle(pairs);
      shuffled.forEach(([h, a], idx) => {
        const fx: Fixture = { id: `${league.code.toLowerCase()}-${ri + 1}-${idx + 1}`, league: league.code, round: ri + 1, index: idx, homeId: h, awayId: a };
        fixtures.push(fx);
      });
    });
  }

  return { teams, players, fixtures, fixturesById: new Map(fixtures.map((f) => [f.id, f])) };
}

function world(): World {
  if (!WORLD) WORLD = buildWorld();
  return WORLD;
}

function publicTeam(t: DemoTeam): Team {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { rating, squad, ...rest } = t;
  return rest;
}
function publicPlayer(p: DemoPlayer): Player {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { role, rating, ...rest } = p;
  return rest;
}

// ---------------------------------------------------------------------------
// Anstoßzeit (abhängig vom heutigen Datum, damit immer ein aktueller Spieltag existiert)
// ---------------------------------------------------------------------------

const KICKOFF_CACHE = new Map<string, Date>();

function kickoffFor(fx: Fixture, todayKey: string): Date {
  const key = `${todayKey}|${fx.id}`;
  const hit = KICKOFF_CACHE.get(key);
  if (hit) return hit;
  if (KICKOFF_CACHE.size > 20000) KICKOFF_CACHE.clear();
  const d = computeKickoff(fx, todayKey);
  KICKOFF_CACHE.set(key, d);
  return d;
}

function computeKickoff(fx: Fixture, todayKey: string): Date {
  const slot = SLOTS[fx.league][fx.index % SLOTS[fx.league].length];
  const base = addDays(todayKey, (fx.round - CURRENT_MATCHDAY[fx.league]) * 7 + slot.d);
  const [hh, mm] = slot.t.split(":").map(Number);
  return berlinToUtc(base, hh, mm);
}

function tvFor(fx: Fixture): TvInfo {
  const slot = SLOTS[fx.league][fx.index % SLOTS[fx.league].length];
  if (!slot.tv) return { status: "unknown", broadcasts: [] };
  return { status: "demo", broadcasts: [{ channel: slot.tv }], source: "Demo-Zuordnung (fiktiv)" };
}

// ---------------------------------------------------------------------------
// Spielsimulation (vollständiger Spielverlauf, deterministisch je Spiel-ID)
// ---------------------------------------------------------------------------

interface SimLineup {
  formation: string;
  xi: { player: DemoPlayer; slot: Slot }[];
  bench: DemoPlayer[];
}
interface Simulation {
  home: SimLineup;
  away: SimLineup;
  events: MatchEvent[];
  stats: MatchStats;
  referee: string;
}

const SIM_CACHE = new Map<string, Simulation>();

function pickLineup(team: DemoTeam, rng: Rng): SimLineup {
  const formation = rng.chance(0.8) ? team.formation! : rng.pick(FORMATION_KEYS);
  const slots = FORMATIONS[formation];
  const used = new Set<string>();
  const xi: SimLineup["xi"] = [];
  for (const slot of slots) {
    let best: DemoPlayer | null = null;
    let bestScore = -Infinity;
    for (const p of team.squad) {
      if (used.has(p.id)) continue;
      if ((slot.role === "TW") !== (p.role === "TW")) continue;
      const fit = p.role === slot.role ? 10 : ROLE_CATEGORY[p.role] === ROLE_CATEGORY[slot.role] ? 0 : -25;
      const score = p.rating + fit + rng.next() * 7;
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    used.add(best!.id);
    xi.push({ player: best!, slot });
  }
  const rest = team.squad.filter((p) => !used.has(p.id)).sort((a, b) => b.rating - a.rating);
  const gk = rest.find((p) => p.role === "TW");
  const bench = [gk!, ...rest.filter((p) => p.role !== "TW").slice(0, 8)];
  return { formation, xi, bench };
}

const SCORER_WEIGHT: Record<Role, number> = { TW: 0, IV: 0.7, LV: 0.9, RV: 0.9, ZDM: 1.2, ZM: 2.4, ZOM: 5, LM: 3.5, RM: 3.5, LA: 6.5, RA: 6.5, MS: 10 };
const ASSIST_WEIGHT: Record<Role, number> = { TW: 0.1, IV: 1, LV: 3, RV: 3, ZDM: 2, ZM: 4, ZOM: 6, LM: 5, RM: 5, LA: 6, RA: 6, MS: 3 };

function simulate(fx: Fixture): Simulation {
  const cached = SIM_CACHE.get(fx.id);
  if (cached) return cached;
  const w = world();
  const rng = new Rng(`sim-${fx.id}`);
  const home = w.teams.get(fx.homeId)!;
  const away = w.teams.get(fx.awayId)!;
  const hl = pickLineup(home, rng);
  const al = pickLineup(away, rng);

  const diff = (home.rating - away.rating) / 10;
  const goalsH = Math.min(7, rng.poisson(1.5 * Math.exp(0.32 * diff)));
  const goalsA = Math.min(7, rng.poisson(1.15 * Math.exp(-0.32 * diff)));

  type Pending = { minute: number; extra?: number; kind: "goal" | "yellow" | "red" | "sub"; side: "home" | "away" };
  const pending: Pending[] = [];
  const randMinute = (): { minute: number; extra?: number } => {
    const m = rng.int(1, 94);
    if (m > 90) return { minute: 90, extra: m - 90 };
    if (m === 45 && rng.chance(0.5)) return { minute: 45, extra: rng.int(1, 3) };
    return { minute: m };
  };
  for (let i = 0; i < goalsH; i++) pending.push({ ...randMinute(), kind: "goal", side: "home" });
  for (let i = 0; i < goalsA; i++) pending.push({ ...randMinute(), kind: "goal", side: "away" });
  for (const side of ["home", "away"] as const) {
    const y = Math.min(5, rng.poisson(1.8));
    for (let i = 0; i < y; i++) pending.push({ ...randMinute(), kind: "yellow", side });
    if (rng.chance(0.035)) pending.push({ minute: rng.int(20, 88), kind: "red", side });
    const subs = rng.int(3, 5);
    const subMinutes = new Set<number>();
    for (let i = 0; i < subs; i++) {
      let m = rng.int(46, 88);
      if (rng.chance(0.3)) m = [46, 60, 61, 70, 75, 80][rng.int(0, 5)];
      subMinutes.add(m);
    }
    subMinutes.forEach((m) => pending.push({ minute: m, kind: "sub", side }));
  }
  const timeOf = (p: { minute: number; extra?: number }) => p.minute + (p.extra ?? 0) / 10;
  pending.sort((a, b) => timeOf(a) - timeOf(b));

  const onPitch = {
    home: new Set(hl.xi.map((x) => x.player.id)),
    away: new Set(al.xi.map((x) => x.player.id)),
  };
  const benchLeft = { home: [...hl.bench], away: [...al.bench] };
  const yellow = new Set<string>();
  const events: MatchEvent[] = [];
  const get = (id: string) => w.players.get(id)!;
  const pitchPlayers = (side: "home" | "away") => [...onPitch[side]].map(get);

  for (const p of pending) {
    const own = pitchPlayers(p.side);
    const opp = pitchPlayers(p.side === "home" ? "away" : "home");
    if (p.kind === "goal") {
      if (rng.chance(0.04) && opp.length) {
        const og = rng.weighted(opp.filter((x) => x.role !== "TW").length ? opp.filter((x) => x.role !== "TW") : opp, (x) => (x.position === "AB" ? 3 : 1));
        events.push({ minute: p.minute, extra: p.extra, type: "OWN_GOAL", side: p.side, playerId: og.id, playerName: og.name });
        continue;
      }
      const scorer = rng.weighted(own, (x) => SCORER_WEIGHT[x.role] * (x.rating / 75) + 0.01);
      const penalty = rng.chance(0.09);
      let assist: DemoPlayer | null = null;
      if (!penalty && rng.chance(0.72)) {
        const cands = own.filter((x) => x.id !== scorer.id);
        if (cands.length) assist = rng.weighted(cands, (x) => ASSIST_WEIGHT[x.role]);
      }
      events.push({
        minute: p.minute, extra: p.extra, type: penalty ? "PENALTY" : "GOAL", side: p.side,
        playerId: scorer.id, playerName: scorer.name, assistId: assist?.id ?? null, assistName: assist?.name ?? null,
      });
    } else if (p.kind === "yellow" || p.kind === "red") {
      if (!own.length) continue;
      const pl = rng.weighted(own, (x) => (x.position === "AB" ? 3 : x.role === "ZDM" ? 3 : x.role === "TW" ? 0.3 : 1.5));
      let type: MatchEvent["type"] = p.kind === "red" ? "RED" : "YELLOW";
      if (type === "YELLOW" && yellow.has(pl.id)) type = "SECOND_YELLOW";
      if (type === "YELLOW") yellow.add(pl.id);
      if (type !== "YELLOW") onPitch[p.side].delete(pl.id);
      events.push({ minute: p.minute, extra: p.extra, type, side: p.side, playerId: pl.id, playerName: pl.name });
    } else {
      const outCands = own.filter((x) => x.role !== "TW");
      if (!outCands.length || !benchLeft[p.side].length) continue;
      const out = rng.weighted(outCands, (x) => 100 - x.rating + (yellow.has(x.id) ? 20 : 0) + (x.position === "ST" ? 10 : 0));
      const sameCat = benchLeft[p.side].filter((b) => b.role !== "TW" && b.position === out.position);
      const pool = sameCat.length ? sameCat : benchLeft[p.side].filter((b) => b.role !== "TW");
      if (!pool.length) continue;
      const inn = rng.pick(pool);
      benchLeft[p.side] = benchLeft[p.side].filter((b) => b.id !== inn.id);
      onPitch[p.side].delete(out.id);
      onPitch[p.side].add(inn.id);
      events.push({ minute: p.minute, type: "SUB", side: p.side, playerId: out.id, playerName: out.name, assistId: inn.id, assistName: inn.name });
    }
  }

  const possH = Math.max(30, Math.min(70, Math.round(50 + diff * 5 + (rng.next() - 0.5) * 14)));
  const xgH = +(goalsH * 0.55 + rng.next() * 1.3 + 0.2).toFixed(2);
  const xgA = +(goalsA * 0.55 + rng.next() * 1.1 + 0.15).toFixed(2);
  const shotsH = Math.max(goalsH + 2, Math.round(xgH * 7 + rng.int(1, 6)));
  const shotsA = Math.max(goalsA + 2, Math.round(xgA * 7 + rng.int(1, 6)));
  const passesTotal = rng.int(780, 1050);
  const passesH = Math.round((passesTotal * possH) / 100);
  const count = (side: "home" | "away", types: MatchEvent["type"][]) => events.filter((e) => e.side === side && types.includes(e.type)).length;
  const stats: MatchStats = {
    possession: [possH, 100 - possH],
    shots: [shotsH, shotsA],
    shotsOnTarget: [Math.min(shotsH, goalsH + rng.int(1, 5)), Math.min(shotsA, goalsA + rng.int(1, 5))],
    xg: [xgH, xgA],
    corners: [rng.int(1, 10), rng.int(1, 9)],
    fouls: [rng.int(7, 17), rng.int(7, 17)],
    offsides: [rng.int(0, 5), rng.int(0, 5)],
    passes: [passesH, passesTotal - passesH],
    passAccuracy: [Math.min(93, Math.round(76 + possH / 5 + rng.next() * 4)), Math.min(93, Math.round(76 + (100 - possH) / 5 + rng.next() * 4))],
    yellowCards: [count("home", ["YELLOW"]), count("away", ["YELLOW"])],
    redCards: [count("home", ["RED", "SECOND_YELLOW"]), count("away", ["RED", "SECOND_YELLOW"])],
  };
  const refSet = NAMES[LEAGUE_NATION[fx.league]];
  const sim: Simulation = { home: hl, away: al, events, stats, referee: `${rng.pick(refSet.first)} ${rng.pick(refSet.last)}` };
  SIM_CACHE.set(fx.id, sim);
  return sim;
}

// ---------------------------------------------------------------------------
// Live-Status aus der Uhrzeit ableiten
// ---------------------------------------------------------------------------

interface Clock {
  status: Match["status"];
  minute: number | null;
  minuteExtra: number | null;
  isVisible: (e: MatchEvent) => boolean;
  fraction: number; // gespielter Anteil (für Statistiken)
}

const HALF1_END = 48; // reale Minuten inkl. Nachspielzeit
const HALF2_START = 63;
const MATCH_END = 112;

function clockFor(kickoff: Date, now: number): Clock {
  const e = (now - kickoff.getTime()) / 60000;
  if (e < 0) return { status: "SCHEDULED", minute: null, minuteExtra: null, isVisible: () => false, fraction: 0 };
  if (e >= MATCH_END) return { status: "FINISHED", minute: null, minuteExtra: null, isVisible: () => true, fraction: 1 };
  if (e < HALF1_END) {
    const minute = Math.min(45, Math.max(1, Math.ceil(e)));
    const extra = e > 45 ? Math.ceil(e - 45) : null;
    return {
      status: "LIVE", minute, minuteExtra: extra, fraction: Math.min(e, 45) / 90,
      isVisible: (ev) => ev.minute <= 45 && ev.minute + (ev.extra ?? 0) <= e,
    };
  }
  if (e < HALF2_START) return { status: "HALFTIME", minute: 45, minuteExtra: null, isVisible: (ev) => ev.minute <= 45, fraction: 0.5 };
  const s = 45 + (e - HALF2_START);
  const minute = Math.min(90, Math.max(46, Math.ceil(s)));
  const extra = s > 90 ? Math.ceil(s - 90) : null;
  return {
    status: "LIVE", minute, minuteExtra: extra, fraction: Math.min(s, 90) / 90,
    isVisible: (ev) => ev.minute <= 45 || ev.minute + (ev.extra ?? 0) <= s,
  };
}

function goalsFrom(events: MatchEvent[]) {
  const isGoal = (e: MatchEvent) => e.type === "GOAL" || e.type === "PENALTY" || e.type === "OWN_GOAL";
  return {
    home: events.filter((e) => isGoal(e) && e.side === "home").length,
    away: events.filter((e) => isGoal(e) && e.side === "away").length,
  };
}

// ---------------------------------------------------------------------------
// Öffentliche Objekte bauen
// ---------------------------------------------------------------------------

function buildMatch(fx: Fixture, todayKey: string, now: number): Match {
  const w = world();
  const kickoff = kickoffFor(fx, todayKey);
  const clock = clockFor(kickoff, now);
  const home = w.teams.get(fx.homeId)!;
  const away = w.teams.get(fx.awayId)!;
  let score: Match["score"] = { home: null, away: null };
  let halftime: Match["halftime"] = { home: null, away: null };
  if (clock.status !== "SCHEDULED") {
    const sim = simulate(fx);
    const visible = sim.events.filter(clock.isVisible);
    score = goalsFrom(visible);
    if (clock.status === "FINISHED" || clock.status === "HALFTIME" || (clock.minute ?? 0) > 45) {
      halftime = goalsFrom(sim.events.filter((e) => e.minute <= 45));
    }
  }
  return {
    id: fx.id,
    league: fx.league,
    matchday: fx.round,
    kickoff: kickoff.toISOString(),
    status: clock.status,
    minute: clock.minute,
    minuteExtra: clock.minuteExtra,
    homeTeam: publicTeam(home),
    awayTeam: publicTeam(away),
    score,
    halftime,
    venue: home.venue,
    referee: null,
    tv: tvFor(fx),
  };
}

function toLineup(l: SimLineup, coach: string | null): Lineup {
  const lp = (p: DemoPlayer, slot?: Slot): LineupPlayer => ({
    playerId: p.id, name: p.name, shirtNumber: p.shirtNumber, position: p.position, x: slot?.x, y: slot?.y,
  });
  return { formation: l.formation, coach, startXI: l.xi.map((x) => lp(x.player, x.slot)), bench: l.bench.map((p) => lp(p)) };
}

function scaleStats(s: MatchStats, f: number, events: MatchEvent[]): MatchStats {
  const sc = (v: [number, number]): [number, number] => [Math.round(v[0] * f), Math.round(v[1] * f)];
  const count = (side: "home" | "away", types: MatchEvent["type"][]) => events.filter((e) => e.side === side && types.includes(e.type)).length;
  const g = goalsFrom(events);
  const shots = sc(s.shots);
  const sot = sc(s.shotsOnTarget);
  return {
    ...s,
    shots: [Math.max(shots[0], g.home), Math.max(shots[1], g.away)],
    shotsOnTarget: [Math.max(sot[0], g.home), Math.max(sot[1], g.away)],
    xg: [+(s.xg[0] * f).toFixed(2), +(s.xg[1] * f).toFixed(2)],
    corners: sc(s.corners),
    fouls: sc(s.fouls),
    offsides: sc(s.offsides),
    passes: sc(s.passes),
    yellowCards: [count("home", ["YELLOW"]), count("away", ["YELLOW"])],
    redCards: [count("home", ["RED", "SECOND_YELLOW"]), count("away", ["RED", "SECOND_YELLOW"])],
  };
}

function buildDetail(fx: Fixture, todayKey: string, now: number): MatchDetail {
  const match = buildMatch(fx, todayKey, now);
  const sim = simulate(fx);
  const w = world();
  const kickoff = new Date(match.kickoff).getTime();
  const clock = clockFor(new Date(kickoff), now);
  const lineupsKnown = now >= kickoff - 60 * 60000; // Aufstellungen ca. 60 Min. vor Anpfiff
  const visible = sim.events.filter(clock.isVisible);
  return {
    ...match,
    referee: sim.referee,
    events: visible,
    lineups: lineupsKnown
      ? { home: toLineup(sim.home, w.teams.get(fx.homeId)!.coach), away: toLineup(sim.away, w.teams.get(fx.awayId)!.coach) }
      : null,
    stats: clock.status === "SCHEDULED" ? null : clock.fraction >= 1 ? sim.stats : scaleStats(sim.stats, clock.fraction, visible),
  };
}

// ---------------------------------------------------------------------------
// Saisonauswertung (Tabelle, Torschützen, Spielerstatistiken)
// ---------------------------------------------------------------------------

function finishedFixtures(league: LeagueCode | null, todayKey: string, now: number): Fixture[] {
  return world().fixtures.filter(
    (fx) => (!league || fx.league === league) && now - kickoffFor(fx, todayKey).getTime() >= MATCH_END * 60000,
  );
}

let STATS_CACHE: { key: string; stats: Map<string, PlayerSeasonStats & { penalties: number }> } | null = null;

function playerStats(todayKey: string, now: number) {
  const done = finishedFixtures(null, todayKey, now);
  const key = `${todayKey}-${done.length}`;
  if (STATS_CACHE?.key === key) return STATS_CACHE.stats;
  const map = new Map<string, PlayerSeasonStats & { penalties: number }>();
  const s = (id: string) => {
    let v = map.get(id);
    if (!v) {
      v = { appearances: 0, starts: 0, minutes: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0, penalties: 0 };
      map.set(id, v);
    }
    return v;
  };
  for (const fx of done) {
    const sim = simulate(fx);
    for (const side of ["home", "away"] as const) {
      const offAt = new Map<string, number>();
      const onAt = new Map<string, number>();
      for (const ev of sim.events) {
        if (ev.side !== side) continue;
        if (ev.type === "SUB") {
          if (ev.playerId) offAt.set(ev.playerId, ev.minute);
          if (ev.assistId) onAt.set(ev.assistId, ev.minute);
        }
        if ((ev.type === "RED" || ev.type === "SECOND_YELLOW") && ev.playerId) offAt.set(ev.playerId, ev.minute);
      }
      for (const { player } of sim[side].xi) {
        const st = s(player.id);
        st.appearances++;
        st.starts++;
        st.minutes += offAt.get(player.id) ?? 90;
      }
      for (const [id, m] of onAt) {
        const st = s(id);
        st.appearances++;
        st.minutes += (offAt.get(id) ?? 90) - m;
      }
    }
    for (const ev of sim.events) {
      if (!ev.playerId) continue;
      if (ev.type === "GOAL" || ev.type === "PENALTY") {
        s(ev.playerId).goals++;
        if (ev.type === "PENALTY") s(ev.playerId).penalties++;
        if (ev.assistId) s(ev.assistId).assists++;
      } else if (ev.type === "YELLOW") s(ev.playerId).yellowCards++;
      else if (ev.type === "RED" || ev.type === "SECOND_YELLOW") s(ev.playerId).redCards++;
    }
  }
  STATS_CACHE = { key, stats: map };
  return map;
}

const EMPTY_STATS: PlayerSeasonStats = { appearances: 0, starts: 0, minutes: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0 };

// ---------------------------------------------------------------------------
// Öffentliche API des Demo-Anbieters
// ---------------------------------------------------------------------------

// Optional für Tests: DEMO_TIME_SHIFT_MINUTES verschiebt die Demo-Uhr (z. B. 900 = +15 Std.)
const ctx = () => {
  const now = Date.now() + Number(process.env.DEMO_TIME_SHIFT_MINUTES ?? 0) * 60000;
  return { now, today: berlinDateKey(new Date(now)) };
};

export const demoProvider = {
  async getLeague(code: LeagueCode): Promise<League> {
    const meta = LEAGUES.find((l) => l.code === code)!;
    const { now, today } = ctx();
    const done = finishedFixtures(code, today, now);
    const rounds = (meta.teamCount - 1) * 2;
    // aktueller Spieltag = erster Spieltag mit nicht beendeten Spielen
    let current = rounds;
    for (let r = 1; r <= rounds; r++) {
      const inRound = world().fixtures.filter((f) => f.league === code && f.round === r);
      if (inRound.some((f) => !done.includes(f))) {
        current = r;
        break;
      }
    }
    return {
      code, name: meta.name, shortName: meta.shortName, country: meta.country, flag: meta.flag, color: meta.color,
      teamCount: meta.teamCount, season: SEASON, currentMatchday: current, totalMatchdays: rounds,
    };
  },

  async getMatchesByDate(dateKey: string): Promise<Match[]> {
    const { now, today } = ctx();
    return world()
      .fixtures.map((fx) => ({ fx, k: kickoffFor(fx, today) }))
      .filter(({ k }) => berlinDateKey(k) === dateKey)
      .map(({ fx }) => buildMatch(fx, today, now))
      .sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  },

  async getMatch(id: string): Promise<MatchDetail | null> {
    const fx = world().fixturesById.get(id);
    if (!fx) return null;
    const { now, today } = ctx();
    return buildDetail(fx, today, now);
  },

  async getLeagueMatches(code: LeagueCode): Promise<Match[]> {
    const { now, today } = ctx();
    return world()
      .fixtures.filter((f) => f.league === code)
      .map((fx) => buildMatch(fx, today, now))
      .sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  },

  async getStandings(code: LeagueCode): Promise<StandingRow[]> {
    const { now, today } = ctx();
    const w = world();
    const teams = [...w.teams.values()].filter((t) => t.league === code);
    const rows = new Map<string, StandingRow>(
      teams.map((t) => [t.id, { position: 0, team: publicTeam(t), played: 0, won: 0, draw: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, form: [] }]),
    );
    const done = finishedFixtures(code, today, now).sort((a, b) => kickoffFor(a, today).getTime() - kickoffFor(b, today).getTime());
    for (const fx of done) {
      const g = goalsFrom(simulate(fx).events);
      const h = rows.get(fx.homeId)!;
      const a = rows.get(fx.awayId)!;
      h.played++; a.played++;
      h.goalsFor += g.home; h.goalsAgainst += g.away;
      a.goalsFor += g.away; a.goalsAgainst += g.home;
      if (g.home > g.away) { h.won++; a.lost++; h.points += 3; h.form.push("W"); a.form.push("L"); }
      else if (g.home < g.away) { a.won++; h.lost++; a.points += 3; a.form.push("W"); h.form.push("L"); }
      else { h.draw++; a.draw++; h.points++; a.points++; h.form.push("D"); a.form.push("D"); }
    }
    const list = [...rows.values()].map((r) => ({ ...r, goalDifference: r.goalsFor - r.goalsAgainst, form: r.form.slice(-5) }));
    list.sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.team.name.localeCompare(b.team.name));
    list.forEach((r, i) => (r.position = i + 1));
    return list;
  },

  async getScorers(code: LeagueCode, limit = 30): Promise<ScorerRow[]> {
    const { now, today } = ctx();
    const stats = playerStats(today, now);
    const w = world();
    const rows = [...w.players.values()]
      .filter((p) => w.teams.get(p.teamId)!.league === code)
      .map((p) => ({ p, s: stats.get(p.id) }))
      .filter((x) => x.s && x.s.goals > 0)
      .sort((a, b) => b.s!.goals - a.s!.goals || b.s!.assists - a.s!.assists || a.s!.minutes - b.s!.minutes)
      .slice(0, limit);
    let rank = 0;
    let lastGoals = -1;
    return rows.map((x, i) => {
      if (x.s!.goals !== lastGoals) { rank = i + 1; lastGoals = x.s!.goals; }
      return {
        rank, player: publicPlayer(x.p), team: publicTeam(w.teams.get(x.p.teamId)!),
        goals: x.s!.goals, assists: x.s!.assists, penalties: x.s!.penalties, appearances: x.s!.appearances,
      };
    });
  },

  async getTeams(code?: LeagueCode): Promise<Team[]> {
    return [...world().teams.values()].filter((t) => !code || t.league === code).map(publicTeam).sort((a, b) => a.name.localeCompare(b.name, "de"));
  },

  async getTeam(id: string) {
    const w = world();
    const t = w.teams.get(id);
    if (!t) return null;
    const { now, today } = ctx();
    const stats = playerStats(today, now);
    const squad = t.squad.map((p) => ({ player: publicPlayer(p), stats: stats.get(p.id) ?? EMPTY_STATS }));
    const matches = w.fixtures.filter((f) => f.homeId === id || f.awayId === id).map((fx) => buildMatch(fx, today, now)).sort((a, b) => a.kickoff.localeCompare(b.kickoff));
    return { team: publicTeam(t), squad, matches };
  },

  async getPlayers(): Promise<{ player: Player; team: Team; stats: PlayerSeasonStats }[]> {
    const w = world();
    const { now, today } = ctx();
    const stats = playerStats(today, now);
    return [...w.players.values()].map((p) => ({ player: publicPlayer(p), team: publicTeam(w.teams.get(p.teamId)!), stats: stats.get(p.id) ?? EMPTY_STATS }));
  },

  async getPlayer(id: string) {
    const w = world();
    const p = w.players.get(id);
    if (!p) return null;
    const { now, today } = ctx();
    const stats = playerStats(today, now).get(id) ?? EMPTY_STATS;
    const team = w.teams.get(p.teamId)!;
    // Letzte Einsätze inkl. persönlicher Ereignisse
    const done = finishedFixtures(team.league, today, now)
      .filter((f) => f.homeId === team.id || f.awayId === team.id)
      .sort((a, b) => kickoffFor(b, today).getTime() - kickoffFor(a, today).getTime())
      .slice(0, 8);
    const recent = done.map((fx) => {
      const sim = simulate(fx);
      const side = fx.homeId === team.id ? "home" : "away";
      const started = sim[side].xi.some((x) => x.player.id === id);
      const subIn = sim.events.find((e) => e.type === "SUB" && e.assistId === id);
      const evs = sim.events.filter((e) => e.playerId === id || e.assistId === id);
      return {
        match: buildMatch(fx, today, now),
        involvement: started ? ("Startelf" as const) : subIn ? ("Eingewechselt" as const) : ("Nicht eingesetzt" as const),
        goals: evs.filter((e) => (e.type === "GOAL" || e.type === "PENALTY") && e.playerId === id).length,
        assists: evs.filter((e) => (e.type === "GOAL" || e.type === "PENALTY") && e.assistId === id).length,
        yellow: evs.some((e) => e.type === "YELLOW" && e.playerId === id),
        red: evs.some((e) => (e.type === "RED" || e.type === "SECOND_YELLOW") && e.playerId === id),
      };
    });
    return { player: publicPlayer(p), team: publicTeam(team), stats, recent };
  },
};
