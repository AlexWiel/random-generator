# Zufallsgenerator / Random Generator

Lost aus eigenen Möglichkeiten mit Farben, Icons, Emojis und Bildern aus: per Glücksrad oder einarmigem Banditen. Läuft komplett im Browser als GitHub Page:

**https://alexwiel.github.io/random-generator/**

## Benutzung

1. Unter **Möglichkeiten** Einträge anlegen: Name, Farbe und auf Wunsch ein Icon, Emoji oder Bild.
2. Oben **Rad** oder **Bandit** wählen und auf **Generieren** klicken. Beim Banditen kannst du auch am Hebel ziehen.

- **Sortieren:** Zeilen am Griff oder Symbol links ziehen oder die Pfeile benutzen. Ein Klick auf den Namen öffnet das Bearbeiten.
- **Ohne Zurücklegen:** Gezogene Einträge kommen nicht noch einmal, bis du alle zurücklegst.
- **Verlauf:** Die letzten 50 Ergebnisse bleiben gespeichert.
- **Export/Import:** Sichert die Liste samt Bildern als JSON-Datei, zum Beispiel für ein anderes Gerät.
- Sprache (Deutsch/Englisch) und Ton lassen sich oben rechts umschalten.

Alle Daten bleiben im Browser des jeweiligen Geräts. Wer die Browserdaten löscht, löscht auch die Liste; ein Export schützt davor.

## Entwicklung

Benötigt Node.js 22 oder neuer.

```bash
npm install
npm run dev        # Entwicklungsserver
npm test           # Unit-Tests
npm run e2e        # Browser-Tests (einmalig vorher: npx playwright install chromium)
npm run build      # Produktions-Build nach dist/
```

Technik: React, TypeScript, Vite, Tailwind CSS, Dexie (IndexedDB) und Motion. Der Stand der Entwicklung steht in [PLAN.md](PLAN.md).

Eine weitere Art der Auslosung ist eine Komponente mit `MachineProps` (`src/components/machine.ts`), die in `src/modes.ts` eingetragen wird.

## Veröffentlichung

Einmalig unter *Settings → Pages → Source* **GitHub Actions** auswählen. Danach testet, baut und veröffentlicht `.github/workflows/deploy.yml` jeden Push auf `main`.
