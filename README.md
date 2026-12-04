# FOOTBALL HUB

Fußball-Plattform für Bundesliga, Premier League, La Liga, Serie A und Ligue 1 –
gebaut mit **Next.js 16**, **TypeScript** und **Tailwind CSS 4**. Dunkles Design mit blauen Akzenten, für das iPad optimiert
(Seitenleiste im Querformat, Tab-Leiste im Hochformat, große Touch-Flächen, „Zum Home-Bildschirm“-fähig).

## Funktionen

| Bereich | Route |
| --- | --- |
| Spiele des Tages, Live-Stände, Filter nach Liga, Status und Datum | `/` |
| TV-Übersicht Deutschland mit Senderfilter | `/tv` |
| Spielcenter: Verlauf, Aufstellung mit Spielfeld, Ersatzbank, Statistiken, Tabelle | `/spiel/[id]` |
| Ligenübersicht | `/ligen` |
| Liga: Tabelle, Spielplan, Ergebnisse, Torschützen | `/ligen/[slug]` |
| Teams (durchsuchbar) und Teamprofil mit Kader, Spielen und Statistiken | `/teams`, `/teams/[id]` |
| Spieler (Suche, Filter, Sortierung) und Spielerprofil | `/spieler`, `/spieler/[id]` |
| Globale Suche | `/suche?q=…` |
| Datenquelle und API-Status | `/datenquelle` |

Live-Seiten laden sich automatisch alle 20–30 Sekunden neu.

## Starten

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm run dev        # Entwicklung: http://localhost:3000
# oder
npm run build && npm start   # Produktionsmodus
```

Auf dem iPad im selben WLAN: `npm run dev -- -H 0.0.0.0` starten und auf dem iPad
`http://<IP-des-Computers>:3000` öffnen. In Safari über „Teilen → Zum Home-Bildschirm“ als App ablegen.

## Datenquellen

**Ohne Konfiguration läuft der Demo-Modus.** Er erzeugt eine fiktive, in sich stimmige Saison
(erfundene Vereine, Spieler, Ergebnisse, Aufstellungen). Alles ist auf jeder Seite als Demo gekennzeichnet.
Live-Spiele werden anhand der aktuellen Uhrzeit simuliert.

### Echte Daten (football-data.org)

1. Kostenlosen Schlüssel holen: https://www.football-data.org/client/register
2. `.env.local` anlegen (Vorlage: `.env.example`):
   ```
   FOOTBALL_DATA_PROVIDER=football-data
   FOOTBALL_DATA_API_KEY=dein-schluessel
   ```
3. Server neu starten.

Der Gratis-Tarif liefert Spiele, Ergebnisse, Tabellen, Torschützen und Kader. Aufstellungen, Ereignisse und
Spielstatistiken gibt es dort nicht. Diese Bereiche zeigen dann „nicht verfügbar“ statt erfundener Werte.

### TV-Übertragungen

Fußball-APIs liefern keine deutschen TV-Sender. Bestätigte Übertragungen werden in
`src/lib/tv-listings.ts` gepflegt (Schlüssel = Spiel-ID, z. B. `fd-537785`, mit Quellenangabe).
Alle anderen Spiele werden als **„Sender unbekannt“** angezeigt.

### Weitere Anbieter

Alle Seiten nutzen die Schnittstelle `DataProvider` (`src/lib/data/provider.ts`).
Für einen weiteren Anbieter (z. B. API-Football oder Sportmonks) einen Adapter nach dem Vorbild von
`src/lib/data/football-data.ts` schreiben und in `src/lib/data/index.ts` auswählen.

## Veröffentlichen (Vercel)

1. Projekt in ein GitHub-Repository hochladen.
2. Auf https://vercel.com mit GitHub anmelden → „Add New Project“ → Repository wählen → „Deploy“.
3. Optional unter „Settings → Environment Variables“ `FOOTBALL_DATA_PROVIDER` und `FOOTBALL_DATA_API_KEY` eintragen und neu deployen.

Alternativ läuft die App auf jedem Node-Server (`npm run build && npm start`), z. B. bei Netlify, Render oder Railway.

## Projektstruktur

```
src/
  app/            Seiten (App Router)
  components/     UI-Bausteine (Spielfeld, Tabellen, Navigation …)
  lib/
    data/         Datenanbieter: demo.ts, football-data.ts, provider.ts, index.ts
    leagues.ts    Ligen und TV-Sender
    tv-listings.ts  bestätigte TV-Übertragungen
    time.ts       Zeitfunktionen (Europe/Berlin)
    types.ts      Datentypen
```

Hinweis für Tests: `DEMO_TIME_SHIFT_MINUTES=300 npm start` verschiebt die Demo-Uhr, um Live-Spiele zu sehen.
