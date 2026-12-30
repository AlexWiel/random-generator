# Entwicklungsplan

Wird mit jeder Phase aktualisiert.
Status: ⬜ offen · 🔄 in Arbeit · ✅ fertig

### Phase 0 – Planung ✅
- ✅ Anforderungen klären, Technologien wählen

### Phase 1 – Grundgerüst & Deployment ✅
- ✅ `PLAN.md` anlegen
- ✅ Vite/React/TypeScript/Tailwind einrichten, `base: './'`
- ✅ Layout, Navigation, zwei Routen, Dark Mode
- ✅ Sprachumschaltung DE/EN (Startwert aus Browsersprache)
- ✅ `deploy.yml`: Tests und Build, danach Deployment bei Push auf `main`

### Phase 2 – Möglichkeiten verwalten ✅
- ✅ Dexie-Datenbank und Datenmodell
- ✅ Einträge anlegen, bearbeiten, löschen, sortieren (Hoch/Runter-Buttons)
- ✅ Farbauswahl mit automatisch vorgeschlagener Farbe
- ✅ Icon-Auswahl mit Suche, Emoji-Feld
- ✅ Bild-Upload per Klick und Drag & Drop mit Vorschau und Verkleinerung
- ✅ Leerer Zustand mit Beispiel-Einträgen auf Knopfdruck

### Phase 3 – Generator & Glücksrad ✅
- ✅ Zufallslogik und Winkelberechnung mit Unit-Tests
- ✅ SVG-Rad mit Farben, Text, Icons, Bildern und lesbarem Kontrast
- ✅ Drehanimation mit realistischem Abbremsen und wackelndem Zeiger
- ✅ Ergebnis-Dialog mit Konfetti, „Nochmal“ und „Schließen“
- ✅ Sonderfälle: 0 Einträge (Link zur Unterseite), 1 Eintrag, Klick während der Drehung

### Phase 4 – Zusatzfunktionen ✅
- ✅ Ziehen ohne Zurücklegen, Restanzeige, Zurücksetzen
- ✅ Verlauf der letzten 50 Ergebnisse, löschbar
- ✅ Sound: Ticken beim Drehen, Fanfare beim Ergebnis, Stummschalter
- ✅ Export/Import mit Validierung und Unit-Tests

### Phase 5 – Feinschliff & Veröffentlichung ✅
- ✅ Mobile Ansicht, Tastaturbedienung, Screenreader-Ansage, `prefers-reduced-motion`
- ✅ Playwright-Test des kompletten Ablaufs
- ✅ README mit Anleitung und Link
- ✅ Pages aktivieren, nach `main` übernehmen, Live-Seite prüfen

### Phase 6 – Mehrere Arten ermöglichen ✅
- ✅ Gemeinsame Schnittstelle, `GeneratorPage` von `Wheel` lösen
- ✅ Navigation und Route für den Banditen, letzte Art merken
- ✅ Texte DE/EN anpassen, App umbenennen (auch README und Seitentitel)

### Phase 7 – Einarmiger Bandit ✅
- ✅ Streifenlogik mit Unit-Tests
- ✅ Automat mit drei Walzen, hell/dunkel, Handy und Desktop
- ✅ Dreh-Animation mit gestaffelten Stopps
- ✅ Hebel: ziehen, anklicken, Tastatur
- ✅ Sounds für Hebel und Walzenstopp

### Phase 8 – Prüfen & Veröffentlichen ✅
- ✅ Browser-Tests für den Banditen, bestehende Tests anpassen
- ✅ README ergänzen
- ✅ Pull Request, Merge, Live-Seite prüfen

### Phase 9 – Liste bequemer bearbeiten ✅
- ✅ Reihenfolge per Drag-and-drop (Maus und Touch), Pfeile bleiben
- ✅ Klick auf den Namen öffnet das Bearbeiten
- ✅ Pull Request, Merge, Live-Seite prüfen

### Phase 10 – Realistischer Bandit ✅
- ✅ Gewölbte Walzen mit 3D-Drehung, Gehäuse mit Messingrahmen, Glas, Leuchtschild und Anzeige
- ✅ Plastischer Hebel
- ✅ Pull Request, Merge, Live-Seite prüfen

### Phase 11 – Drag-and-drop direkt nach dem Laden 🔄
- ✅ Animationsbibliothek vollständig mitladen, Test für langsame Verbindungen
- ⬜ Pull Request, Merge, Live-Seite prüfen
