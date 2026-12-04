// FIKTIVE Vereine, Orte und Namen für den Demo-Modus.
// Alle Namen sind erfunden und stehen in keinem Zusammenhang mit realen Vereinen oder Personen.

import type { LeagueCode } from "../types";

export interface DemoTeamDef {
  name: string;
  short: string;
  tla: string;
  city: string;
  colors: [string, string];
}

export const DEMO_TEAMS: Record<LeagueCode, DemoTeamDef[]> = {
  BL1: [
    { name: "FC Rheinhafen", short: "Rheinhafen", tla: "RHF", city: "Rheinhafen", colors: ["#c8102e", "#ffffff"] },
    { name: "Borussia Lindenfeld", short: "Lindenfeld", tla: "BLF", city: "Lindenfeld", colors: ["#fcd116", "#111111"] },
    { name: "SV Nordtal 04", short: "Nordtal", tla: "NOR", city: "Nordtal", colors: ["#1d4ed8", "#ffffff"] },
    { name: "Eintracht Kaltenbach", short: "Kaltenbach", tla: "EKB", city: "Kaltenbach", colors: ["#111111", "#dc2626"] },
    { name: "VfB Hohenstein", short: "Hohenstein", tla: "VFH", city: "Hohenstein", colors: ["#ffffff", "#dc2626"] },
    { name: "1. FC Marktberg", short: "Marktberg", tla: "FCM", city: "Marktberg", colors: ["#991b1b", "#ffffff"] },
    { name: "TSV Wiesenau", short: "Wiesenau", tla: "TSW", city: "Wiesenau", colors: ["#15803d", "#ffffff"] },
    { name: "Fortuna Elbmark", short: "Elbmark", tla: "FEM", city: "Elbmark", colors: ["#0ea5e9", "#0f172a"] },
    { name: "SC Bergheide", short: "Bergheide", tla: "SCB", city: "Bergheide", colors: ["#f97316", "#111827"] },
    { name: "VfL Sonnenfeld", short: "Sonnenfeld", tla: "VSF", city: "Sonnenfeld", colors: ["#22c55e", "#ffffff"] },
    { name: "Union Kesselbrück", short: "Kesselbrück", tla: "UKB", city: "Kesselbrück", colors: ["#b91c1c", "#facc15"] },
    { name: "Hansa Ostkap", short: "Ostkap", tla: "HOK", city: "Ostkap", colors: ["#1e3a8a", "#ffffff"] },
    { name: "Alemannia Tannwald", short: "Tannwald", tla: "ATW", city: "Tannwald", colors: ["#facc15", "#111111"] },
    { name: "SpVgg Mühlenbach", short: "Mühlenbach", tla: "SPM", city: "Mühlenbach", colors: ["#7c3aed", "#ffffff"] },
    { name: "Rot-Weiss Falkenau", short: "Falkenau", tla: "RWF", city: "Falkenau", colors: ["#dc2626", "#f8fafc"] },
    { name: "Germania Steinbrück", short: "Steinbrück", tla: "GST", city: "Steinbrück", colors: ["#334155", "#38bdf8"] },
    { name: "Kickers Auental", short: "Auental", tla: "KAU", city: "Auental", colors: ["#0891b2", "#ffffff"] },
    { name: "Viktoria Brunnstadt", short: "Brunnstadt", tla: "VBR", city: "Brunnstadt", colors: ["#065f46", "#fde68a"] },
  ],
  PL: [
    { name: "Kingsbridge United", short: "Kingsbridge", tla: "KBU", city: "Kingsbridge", colors: ["#b91c1c", "#ffffff"] },
    { name: "Harrowgate Athletic", short: "Harrowgate", tla: "HAA", city: "Harrowgate", colors: ["#1e40af", "#ffffff"] },
    { name: "Westmoor City", short: "Westmoor", tla: "WMC", city: "Westmoor", colors: ["#7dd3fc", "#0f172a"] },
    { name: "Ravenshire FC", short: "Ravenshire", tla: "RAV", city: "Ravenshire", colors: ["#111827", "#e5e7eb"] },
    { name: "Blackwater Town", short: "Blackwater", tla: "BWT", city: "Blackwater", colors: ["#0f172a", "#f59e0b"] },
    { name: "Eastholm Wanderers", short: "Eastholm", tla: "EHW", city: "Eastholm", colors: ["#f97316", "#1f2937"] },
    { name: "Northcliff Albion", short: "Northcliff", tla: "NCA", city: "Northcliff", colors: ["#2563eb", "#facc15"] },
    { name: "Sterling Vale", short: "Sterling", tla: "STV", city: "Sterling Vale", colors: ["#7f1d1d", "#93c5fd"] },
    { name: "Thornbury Rangers", short: "Thornbury", tla: "THR", city: "Thornbury", colors: ["#16a34a", "#ffffff"] },
    { name: "Oakhaven Villa", short: "Oakhaven", tla: "OHV", city: "Oakhaven", colors: ["#881337", "#38bdf8"] },
    { name: "Redmarsh Rovers", short: "Redmarsh", tla: "RMR", city: "Redmarsh", colors: ["#dc2626", "#111827"] },
    { name: "Ironbridge County", short: "Ironbridge", tla: "IBC", city: "Ironbridge", colors: ["#475569", "#f8fafc"] },
    { name: "Silverport FC", short: "Silverport", tla: "SPF", city: "Silverport", colors: ["#94a3b8", "#1e3a8a"] },
    { name: "Greywick Forest", short: "Greywick", tla: "GWF", city: "Greywick", colors: ["#166534", "#fef08a"] },
    { name: "Elmstead Orient", short: "Elmstead", tla: "ELO", city: "Elmstead", colors: ["#ea580c", "#ffffff"] },
    { name: "Copperfield United", short: "Copperfield", tla: "CPU", city: "Copperfield", colors: ["#b45309", "#1c1917"] },
    { name: "Larkspur Athletic", short: "Larkspur", tla: "LKA", city: "Larkspur", colors: ["#6d28d9", "#fde047"] },
    { name: "Brackenridge City", short: "Brackenridge", tla: "BRC", city: "Brackenridge", colors: ["#0369a1", "#ffffff"] },
    { name: "Saltmere Town", short: "Saltmere", tla: "SMT", city: "Saltmere", colors: ["#0d9488", "#f8fafc"] },
    { name: "Hollowmead FC", short: "Hollowmead", tla: "HMF", city: "Hollowmead", colors: ["#be123c", "#fbbf24"] },
  ],
  PD: [
    { name: "Real Montaval", short: "Montaval", tla: "RMV", city: "Montaval", colors: ["#ffffff", "#6d28d9"] },
    { name: "Atlético Sierramar", short: "Sierramar", tla: "ASM", city: "Sierramar", colors: ["#dc2626", "#ffffff"] },
    { name: "CD Valdeluz", short: "Valdeluz", tla: "VDL", city: "Valdeluz", colors: ["#1d4ed8", "#dc2626"] },
    { name: "UD Puerto Claro", short: "Puerto Claro", tla: "UPC", city: "Puerto Claro", colors: ["#facc15", "#1e3a8a"] },
    { name: "Deportivo Robledo", short: "Robledo", tla: "DRO", city: "Robledo", colors: ["#2563eb", "#ffffff"] },
    { name: "Sporting Almenar", short: "Almenar", tla: "SAL", city: "Almenar", colors: ["#16a34a", "#ffffff"] },
    { name: "CF Torrealta", short: "Torrealta", tla: "CFT", city: "Torrealta", colors: ["#b91c1c", "#111827"] },
    { name: "Racing Villaverde Sur", short: "Villaverde", tla: "RVS", city: "Villaverde", colors: ["#047857", "#f8fafc"] },
    { name: "SD Peñaroja", short: "Peñaroja", tla: "SDP", city: "Peñaroja", colors: ["#e11d48", "#fef3c7"] },
    { name: "RC Castellblanc", short: "Castellblanc", tla: "RCC", city: "Castellblanc", colors: ["#f8fafc", "#0f172a"] },
    { name: "Unión Riosol", short: "Riosol", tla: "URS", city: "Riosol", colors: ["#f59e0b", "#111827"] },
    { name: "CD Monteluna", short: "Monteluna", tla: "CDM", city: "Monteluna", colors: ["#0ea5e9", "#ffffff"] },
    { name: "Real Alborán", short: "Alborán", tla: "RAL", city: "Alborán", colors: ["#1e3a8a", "#f8fafc"] },
    { name: "Atlético Navarrosa", short: "Navarrosa", tla: "ANV", city: "Navarrosa", colors: ["#be123c", "#1e293b"] },
    { name: "UD Las Brisas", short: "Las Brisas", tla: "ULB", city: "Las Brisas", colors: ["#fde047", "#0369a1"] },
    { name: "CF Olivares", short: "Olivares", tla: "CFO", city: "Olivares", colors: ["#4d7c0f", "#ffffff"] },
    { name: "SD Cabo Plata", short: "Cabo Plata", tla: "SCP", city: "Cabo Plata", colors: ["#64748b", "#f8fafc"] },
    { name: "Granadilla CF", short: "Granadilla", tla: "GRA", city: "Granadilla", colors: ["#9f1239", "#ffffff"] },
    { name: "Villa Esmeralda CF", short: "Esmeralda", tla: "VEC", city: "Villa Esmeralda", colors: ["#059669", "#111827"] },
    { name: "CD Arenales", short: "Arenales", tla: "CDA", city: "Arenales", colors: ["#c2410c", "#fff7ed"] },
  ],
  SA: [
    { name: "AC Valdoro", short: "Valdoro", tla: "VAL", city: "Valdoro", colors: ["#dc2626", "#111111"] },
    { name: "US Monteluce", short: "Monteluce", tla: "MON", city: "Monteluce", colors: ["#1d4ed8", "#111111"] },
    { name: "SS Lagonera", short: "Lagonera", tla: "LAG", city: "Lagonera", colors: ["#7dd3fc", "#ffffff"] },
    { name: "Calcio Torrebianca", short: "Torrebianca", tla: "TOR", city: "Torrebianca", colors: ["#f8fafc", "#111827"] },
    { name: "AS Riviera Azzurra", short: "Riviera", tla: "RIV", city: "Riviera Azzurra", colors: ["#0284c7", "#facc15"] },
    { name: "FC Castelverde", short: "Castelverde", tla: "CAS", city: "Castelverde", colors: ["#15803d", "#ffffff"] },
    { name: "Virtus Pietralba", short: "Pietralba", tla: "PIE", city: "Pietralba", colors: ["#a16207", "#1c1917"] },
    { name: "US Fiumeargento", short: "Fiumeargento", tla: "FIU", city: "Fiumeargento", colors: ["#94a3b8", "#1e3a8a"] },
    { name: "AC Collerosso", short: "Collerosso", tla: "COL", city: "Collerosso", colors: ["#b91c1c", "#facc15"] },
    { name: "Sporting Vallescura", short: "Vallescura", tla: "VSC", city: "Vallescura", colors: ["#4c1d95", "#ffffff"] },
    { name: "US Lunamare", short: "Lunamare", tla: "LUN", city: "Lunamare", colors: ["#0e7490", "#f8fafc"] },
    { name: "AC Borgoforte", short: "Borgoforte", tla: "BOR", city: "Borgoforte", colors: ["#7f1d1d", "#0f172a"] },
    { name: "FC Altamonte", short: "Altamonte", tla: "ALT", city: "Altamonte", colors: ["#f97316", "#1e3a8a"] },
    { name: "SS Cervaro", short: "Cervaro", tla: "CER", city: "Cervaro", colors: ["#16a34a", "#111827"] },
    { name: "Polisportiva Solemonte", short: "Solemonte", tla: "SOL", city: "Solemonte", colors: ["#eab308", "#dc2626"] },
    { name: "AC Marinella", short: "Marinella", tla: "MAR", city: "Marinella", colors: ["#2563eb", "#ffffff"] },
    { name: "US Rocca d'Oro", short: "Rocca d'Oro", tla: "ROC", city: "Rocca d'Oro", colors: ["#ca8a04", "#111111"] },
    { name: "AS Vignolo", short: "Vignolo", tla: "VIG", city: "Vignolo", colors: ["#9d174d", "#fdf2f8"] },
    { name: "FC Aquila Nera", short: "Aquila Nera", tla: "AQN", city: "Aquila", colors: ["#0f172a", "#e2e8f0"] },
    { name: "Real Portobello Calcio", short: "Portobello", tla: "POR", city: "Portobello", colors: ["#06b6d4", "#0f172a"] },
  ],
  FL1: [
    { name: "Olympique Mirabel", short: "Mirabel", tla: "OMI", city: "Mirabel", colors: ["#38bdf8", "#ffffff"] },
    { name: "AS Saint-Clairval", short: "Saint-Clairval", tla: "ASC", city: "Saint-Clairval", colors: ["#16a34a", "#ffffff"] },
    { name: "Paris Rive-Est FC", short: "Rive-Est", tla: "PRE", city: "Rive-Est", colors: ["#1e3a8a", "#dc2626"] },
    { name: "Stade Bellerive", short: "Bellerive", tla: "SBE", city: "Bellerive", colors: ["#dc2626", "#111111"] },
    { name: "RC Valombre", short: "Valombre", tla: "RCV", city: "Valombre", colors: ["#facc15", "#dc2626"] },
    { name: "OGC Port-Lumière", short: "Port-Lumière", tla: "OPL", city: "Port-Lumière", colors: ["#b91c1c", "#111827"] },
    { name: "SC Beaulac", short: "Beaulac", tla: "SCB", city: "Beaulac", colors: ["#0ea5e9", "#0f172a"] },
    { name: "US Château-Vert", short: "Château-Vert", tla: "UCV", city: "Château-Vert", colors: ["#15803d", "#fef3c7"] },
    { name: "Olympique Rochemont", short: "Rochemont", tla: "ORO", city: "Rochemont", colors: ["#f8fafc", "#2563eb"] },
    { name: "AJ Sainte-Aube", short: "Sainte-Aube", tla: "AJS", city: "Sainte-Aube", colors: ["#f97316", "#1e293b"] },
    { name: "FC Lavandière", short: "Lavandière", tla: "FCL", city: "Lavandière", colors: ["#7c3aed", "#f8fafc"] },
    { name: "Stade Côte d'Argent", short: "Côte d'Argent", tla: "SCA", city: "Côte d'Argent", colors: ["#94a3b8", "#0f172a"] },
    { name: "EA Clairefont", short: "Clairefont", tla: "EAC", city: "Clairefont", colors: ["#e11d48", "#f8fafc"] },
    { name: "AS Pontvieux", short: "Pontvieux", tla: "ASP", city: "Pontvieux", colors: ["#1d4ed8", "#facc15"] },
    { name: "Racing Mont-Ardent", short: "Mont-Ardent", tla: "RMA", city: "Mont-Ardent", colors: ["#0f766e", "#ffffff"] },
    { name: "FC Hautmarais", short: "Hautmarais", tla: "FCH", city: "Hautmarais", colors: ["#a16207", "#111111"] },
    { name: "US Villefranche-Est", short: "Villefranche-Est", tla: "UVE", city: "Villefranche-Est", colors: ["#be185d", "#111827"] },
    { name: "Girondins de Belcastel", short: "Belcastel", tla: "GDB", city: "Belcastel", colors: ["#0c4a6e", "#ffffff"] },
  ],
};

export type NameSet = { first: string[]; last: string[]; nationality: string };

export const NAMES: Record<string, NameSet> = {
  DE: {
    nationality: "Deutschland",
    first: ["Lukas", "Jonas", "Finn", "Leon", "Niklas", "Moritz", "Felix", "Tim", "Paul", "Jannik", "Luca", "Maximilian", "Tobias", "Fabian", "Malte", "Hannes", "Ole", "Jakob", "Till", "Nils", "Marvin", "Kilian", "Jonte", "Henrik", "Lennart"],
    last: ["Brandauer", "Kessler", "Holtkamp", "Wendler", "Fahrenholz", "Lindqvist", "Strothmann", "Bergemann", "Kranich", "Overkamp", "Thielmann", "Rauscher", "Wegener", "Hilbrecht", "Sander", "Pfeiffer", "Dorfmüller", "Albrecht", "Engelhardt", "Haverkamp", "Steinmetz", "Lohmeier", "Rettberg", "Winkelmann", "Brückner"],
  },
  EN: {
    nationality: "England",
    first: ["Oliver", "Harry", "Jack", "George", "Charlie", "Alfie", "Freddie", "Archie", "Callum", "Mason", "Reece", "Tyler", "Kieran", "Declan", "Connor", "Ellis", "Rhys", "Jamie", "Ollie", "Lewis"],
    last: ["Ashcombe", "Whitfield", "Pembury", "Langford", "Hawthorne", "Cresswell", "Thornton", "Blackwood", "Ellery", "Merriweather", "Fairbairn", "Holloway", "Kingsley", "Radcliffe", "Stanwick", "Ainsworth", "Bramley", "Doherty", "Fenwick", "Gatling"],
  },
  ES: {
    nationality: "Spanien",
    first: ["Álvaro", "Pablo", "Sergio", "Iker", "Unai", "Marcos", "Adrián", "Rubén", "Hugo", "Diego", "Javier", "Raúl", "Mario", "Óscar", "Íñigo", "Nacho", "Carlos", "Dani", "Asier", "Gonzalo"],
    last: ["Arrieta", "Valcárcel", "Montoya", "Echeverri", "Saldaña", "Benavente", "Carrasco", "Iturralde", "Ordóñez", "Peralta", "Quiroga", "Robledo", "Santamarta", "Urquiza", "Villaseñor", "Zubiaurre", "Bermejo", "Cifuentes", "Escobedo", "Lacalle"],
  },
  IT: {
    nationality: "Italien",
    first: ["Lorenzo", "Matteo", "Davide", "Federico", "Alessandro", "Riccardo", "Tommaso", "Gabriele", "Nicolò", "Pietro", "Simone", "Andrea", "Edoardo", "Filippo", "Giacomo", "Leonardo", "Michele", "Stefano", "Manuel", "Samuele"],
    last: ["Albertazzi", "Bellandi", "Cavallaro", "D'Ambrosio", "Esposti", "Ferraresi", "Giordanelli", "Lombardini", "Marchetto", "Novellino", "Orlandini", "Pellegatti", "Quaranta", "Ruggeri", "Santoro", "Tamburini", "Vescovi", "Zanchetta", "Bonfanti", "Castellucci"],
  },
  FR: {
    nationality: "Frankreich",
    first: ["Hugo", "Théo", "Lucas", "Mathis", "Enzo", "Nathan", "Maxime", "Antoine", "Bastien", "Clément", "Romain", "Yanis", "Kylian", "Adrien", "Florian", "Loïc", "Quentin", "Rayan", "Mathéo", "Noah"],
    last: ["Beaulieu", "Chevalier", "Delacroix", "Fontaine", "Garnier", "Lemaire", "Marchand", "Perrin", "Rousseau", "Vasseur", "Aubert", "Bonnefoy", "Courtois-Lame", "Duplessis", "Fauvel", "Guérin", "Lacombe", "Moreau-Vidal", "Pelletier", "Ravel"],
  },
  INT: {
    nationality: "International",
    first: ["Mateus", "Thiago", "Kofi", "Yusuf", "Jens", "Mikkel", "Bram", "Sander", "Luka", "Ivan", "Rafael", "Joaquín", "Aleksander", "Emre", "Kwame", "Sven", "Tomás", "Wout", "Nikola", "Darko", "Anders", "Bruno", "Caio", "Dries", "Elias", "Filip", "Gustav", "Hakon", "Ilir", "Jovan", "Kasper", "Lasse", "Milan", "Nuno", "Osman", "Pedro", "Rasmus", "Stefan", "Teun", "Vasco"],
    last: ["Andersen", "Van Dalen", "Mensah", "Kovačević", "Pereira", "Öztürk", "Nyberg", "De Wilde", "Haugland", "Marković", "Oliveira", "Lindholm", "Asante", "Janssen", "Rodrigues", "Petrović", "Dahlberg", "Ferreira", "Okafor", "Vermeulen", "Albuquerque", "Bakker", "Cardoso", "Dragović", "Eriksen-Moe", "Fagerlund", "Gashi", "Holmqvist", "Ivarsson", "Jovanović", "Kristiansen", "Lorenzen", "Mortensen", "Novak", "Osei", "Pacheco", "Quist", "Rasmussen", "Sørlie", "Tadić-Berg"],
  },
};

export const INT_NATIONALITIES = ["Brasilien", "Niederlande", "Dänemark", "Norwegen", "Kroatien", "Serbien", "Ghana", "Portugal", "Belgien", "Schweden", "Türkei", "Argentinien", "Österreich", "Schweiz", "Nigeria"];

export const LEAGUE_NATION: Record<LeagueCode, string> = { BL1: "DE", PL: "EN", PD: "ES", SA: "IT", FL1: "FR" };

export function venueName(league: LeagueCode, city: string, i: number): string {
  switch (league) {
    case "BL1":
      return i % 2 ? `${city}-Arena` : `Stadion ${city}`;
    case "PL":
      return i % 2 ? `${city} Park` : `${city} Road`;
    case "PD":
      return `Estadio ${city}`;
    case "SA":
      return `Stadio Comunale ${city}`;
    case "FL1":
      return `Stade de ${city}`;
  }
}
