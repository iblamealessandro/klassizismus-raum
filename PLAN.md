# PLAN.md: Checkliste für „Ordnung, Licht und Antike: Ein europäischer Salon des Klassizismus um 1790“

## Phase 1: Projekt-Setup & Lokale Museumsbilder (CC0)
- [x] `.gitignore` erstellen (`node_modules`, `dist`, `.env*`, `.DS_Store`, `*.local`)
- [x] `package.json`, `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts` anlegen (Base-Path `/`, Output `dist`, reines statisches Frontend)
- [x] `index.html` mit `<meta name="robots" content="noindex, nofollow" />`, Fonts und Ausstellungstitel (ohne Gedankenstriche) anlegen
- [x] Lokale npm-Pakete in `D:\studio\klassizismus-raum` installieren (`react`, `react-dom`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`)
- [x] `public/artworks/` anlegen und alle 5 Met-Museum-IIIF-Bilder lokal herunterladen:
  - [x] `public/artworks/david-sokrates.jpg`
  - [x] `public/artworks/kauffmann-telemach.jpg`
  - [x] `public/artworks/piranesi-pantheon.jpg`
  - [x] `public/artworks/jacob-armstuhl.jpg`
  - [x] `public/artworks/valadier-kandelaber.jpg`
- [x] Prozedurale Canvas-Fallbacks für alle Texturen sowie Schautafeln für Brandenburger Tor, Wedgwood Portland-Vase, Prinzessinnengruppe, Kassettendecke, Wandtext-Tafel, Decken-Plakette und QR-Tafel implementieren

## Phase 2: Datenmodell & Kuratierte Museumsinhalte
- [x] Ausstellungstitel und Transparenz-Hinweis („Didaktische Rekonstruktion“) definieren
- [x] Zentralen Wandtext (Wand 2) in Standardfassung und „Einfacher Sprache“ anlegen
- [x] Alle 9 interaktiven Stationen in exakter 6-Punkte-Reihenfolge (inkl. Seh-Einladung, belegter Fakten, offener Frage, Link und Einfacher Sprache) anlegen:
  - [x] Station 1 [Wand 1]: Giovanni Battista Piranesi: Ansicht des Pantheons in Rom (ca. 1761)
  - [x] Station 2 [Wand 1]: Carl Gotthard Langhans / Johann Gottfried Schadow: Brandenburger Tor (1788 bis 1791, Quadriga 1793)
  - [x] Station 3 [Wand 2]: Jacques-Louis David: Der Tod des Sokrates (1787)
  - [x] Station 4 [Wand 2]: Angelika Kauffmann: Die Trauer des Telemach (1783)
  - [x] Station 5 [Wand 3]: Georges Jacob / Louis-François Chatard: Armstuhl (Fauteuil) aus Saint-Cloud (1788)
  - [x] Station 6 [Wand 3]: Luigi Valadier: Paar fünfflammige Kandelaber aus dem Palazzo Borghese (ca. 1774 bis 1785)
  - [x] Station 7 [Wand 3]: Josiah Wedgwood & Sons: Portland-Vase (ca. 1790)
  - [x] Station 8 [Raummitte]: Johann Gottfried Schadow: Prinzessinnengruppe (1795 bis 1797)
  - [x] Station 9 [Decke]: Kassettendecke mit Rosetten, Stuckrahmen und Blattornamenten (Didaktische Rekonstruktion)
- [x] 4 Materialproben, 7-Schritte-Handlungsplan und Analog-&-Digital-Daten anlegen
- [x] Strenges Copy-Audit: 0 Gedankenstriche (Halbgeviertstrich oder Geviertstrich) in allen sichtbaren Texten prüfen

## Phase 3: Präzise 3D-Raumarchitektur, Möbel, Licht & Animation
- [x] Raumhülle (12 m x 10 m x 4.8 m), Kassettenparkett (`y = 0`), salbeiblaue Wände mit Sockelleisten, Pilastern, Stuckrahmen, Kranzgesims und Südwand-Doppeltür
- [x] Cremeweiße 3x3-Kassettendecke (`y = 4.8`) mit vergoldeten Rosetten, Kronleuchter und klickbarer Plakette „Didaktische Rekonstruktion“
- [x] Wand 1 (West): Piranesi-Radierung, 3 Mini-Halbsäulen (Dorisch, Ionisch, Korinthisch), Brandenburger-Tor-Schautafel + 3D-Modell auf Sockel
- [x] Wand 2 (Nord): Große klickbare Wandtext-Tafel, David „Der Tod des Sokrates“, Kauffmann „Die Trauer des Telemach“
- [x] Wand 3 (Ost): Jacob-Tafel + prozeduraler 3D-Armstuhl, Valadier-Tafel + 2 flackernde 3D-Kandelaber, Portland-Vase-Tafel + Materialstation (4 klickbare 3D-Proben + QR-Tafel)
- [x] Raummitte: Schadows Prinzessinnengruppe in Carrara-Marmor auf Sockel + gepolsterte Museums-Sitzbank mit barrierefreier Bewegungsfläche
- [x] Zwei Lichtstimmungen („Tageslicht im Museum“ / „Abendlicher Kerzensalon“), goldene Staubpartikel, pulsierende Gold-Hotspots
- [x] Kamera-Start `[0, 1.75, 3.6]` auf `[0, 1.85, -4.5]`, weiche Lerp-Fahrten mit sofortiger Nutzerübernahme, Raumgrenzen-Clamping, WASD/Pfeiltasten, Geführter Rundgang, DPR `[1, 1.75]`

## Phase 4: Edle Museums-UI, Barrierefreiheit & Handlungsplan-Overlay
- [x] Museums-Farbpalette und Typografie (`Cormorant Garamond` / `Inter`) + Hoher Kontrast & Große Schrift
- [x] Start-Overlay mit Transparenz-Hinweis, „Salon betreten“ und „Geführten Rundgang starten“
- [x] Ein-/ausblendbare Top-Leiste (Wandtext, Handlungsplan & Grundriss, Analog & Digital, Licht-Umschalter, Einfache Sprache, Hoher Kontrast)
- [x] Objektkarten-Panel mit 6-Punkte-Struktur, Einfacher Sprache und Web-Speech-Audio-Guide (`de-DE`)
- [x] Handlungsplan-&-Grundriss-Overlay mit interaktivem, maßstabsgetreuem 2D-SVG-Grundriss und 7-Schritte-Handlungsplan
- [x] Analog-&-Digital-Overlay und Materialproben-Ansicht
- [x] Kompakte untere Stationen-Leiste, Escape und Pfeiltasten-Navigation

## Phase 5: Prüfung, Visuelle Kontrolle, Git-Commit & Cloudflare-Deploy
- [x] `npm.cmd run build` fehlerfrei ausführen und 0-Gedankenstriche-Audit + `robots`-Tag + Ausschluss von `PLAN.md` in `dist/` prüfen
- [x] Lokalen Preview-Server starten und im Browser prüfen (max. 3 Screenshots: Raumübersicht, Objektkarte, Handlungsplan & SVG-Grundriss; 0 Konsolen- und 0 WebGL-Fehler)
- [x] Visuelle Kontrolle aller Screenshots (keine schwebenden/clippenden Objekte, gute Ausleuchtung)
- [x] Git-Commit auf Branch `main` in `D:\studio\klassizismus-raum`
- [x] Cloudflare Pages Deployment (`npx.cmd -y wrangler pages deploy dist --project-name klassizismus-raum`) und Live-URL verifizieren
