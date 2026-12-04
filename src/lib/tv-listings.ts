// GEPFLEGTE TV-ÜBERTRAGUNGEN (Deutschland)
//
// Fußball-APIs liefern in der Regel KEINE deutschen TV-Sender. Damit FOOTBALL HUB
// keine Übertragungen erfindet, werden Sender nur angezeigt, wenn sie hier
// (oder in einer später angebundenen TV-Datenquelle) bestätigt eingetragen sind.
// Alle anderen Spiele werden als "Sender unbekannt" gekennzeichnet.
//
// Schlüssel = Spiel-ID der echten API (z. B. "fd-537785" bei football-data.org).
// Beispiel:
//   "fd-537785": { broadcasts: [{ channel: "sky" }], source: "Sky Sendeplan, abgerufen am 01.12.2026" },

import type { Broadcast } from "./types";

export const TV_LISTINGS: Record<string, { broadcasts: Broadcast[]; source: string }> = {
  // Noch keine bestätigten Einträge.
};
