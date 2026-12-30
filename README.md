# Zufallsgenerator / Random Generator

Ein Glücksrad mit eigenen Möglichkeiten, Farben, Icons, Emojis und Bildern. Läuft komplett im Browser als GitHub Page:

**https://alexwiel.github.io/random-generator/**

## Benutzung

1. Unter **Möglichkeiten** Einträge anlegen: Name, Farbe und auf Wunsch ein Icon, Emoji oder Bild.
2. Unter **Rad** auf **Generieren** klicken.

- **Ohne Zurücklegen:** Gezogene Einträge fallen aus dem Rad, bis du alle zurücklegst.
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

## Veröffentlichung

Einmalig unter *Settings → Pages → Source* **GitHub Actions** auswählen. Danach testet, baut und veröffentlicht `.github/workflows/deploy.yml` jeden Push auf `main`.
