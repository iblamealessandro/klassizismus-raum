# PLAN.md: ArchViz-Redesign & UX-Optimierung fuer „Ordnung, Licht und Antike: Ein europaeischer Salon des Klassizismus um 1790“

## Phase 1: Pakete, Sketchfab-MCP & Poly-Haven-CC0-Assets
- [x] `wrangler.jsonc` / `wrangler.toml` entfernen und `package.json` auf `vite preview` sowie Cloudflare Pages Deploy umstellen
- [x] Lokale npm-Pakete installieren (`postprocessing`, `n8ao`, `three-good-godrays`, `three-mesh-bvh`)
- [x] Sketchfab-3D-Scans (< 15 MB GLB) nach `public/assets/models/sketchfab/` laden:
  - [x] `brandenburger-tor.glb`
  - [x] `portland-vase.glb`
  - [x] `classical-statue.glb`
  - [x] `louis-armchair.glb`
- [x] Poly-Haven-CC0-Assets (1K) nach `public/assets/` laden:
  - [x] HDRI `vestibule` nach `public/assets/hdri/museum.hdr`
  - [x] PBR-Texturen (`herringbone_parquet`, `marble_01`, `plastered_wall_02`)
  - [x] 3D-Modelle (`Chandelier_03`, `brass_candleholders`, `ClassicConsole_01`, `ArmChair_01`, `marble_bust_01`, `brass_vase_03`)
- [x] Echte Museumsbilder in `public/artworks/` vervollstaendigen (`brandenburger-tor.jpg`, `portland-vase.jpg`, `prinzessinnengruppe.jpg`)

## Phase 2: Bereinigung von Inhalten, Daten & UI-Bugs
- [x] 7-Schritte-Handlungsplan komplett entfernen und auf reinen `Raumgrundriss` umstellen
- [x] Audio-Guide (`useAudioGuide.ts` & Vorlesen-Buttons) komplett entfernen
- [x] Umschalter „Einfache Sprache“ komplett aus Top-Leiste, Wandtext und Objektkarten entfernen
- [x] Top-Leiste optimieren (`Wandtext`, `Raumgrundriss`, `Analog & Digital`, `Tageslicht`/`Abendlicher Salon`, `Marker`-Toggle, `Große Schrift & Kontrast`)
- [x] Scroll-Reset-Fix (`scrollTop = 0`) in `ExhibitCardPanel` beim Stationswechsel implementieren
- [x] Fakten-Korrekturen: Station 1 (`1775 bis 1776, Rom`) & Station 7 (`ca. 1790 bis 1796`, Art Institute of Chicago Inv. 1979.738) + CC-BY-Hinweise in `Analog & Digital`
- [x] Strenge Copy-Pruefung: 0 Gedankenstriche (`–` oder `—`) in allen sichtbaren Texten

## Phase 3: Fotorealistische Rendering-Pipeline, Architektur & 3D-Exponate
- [x] `three-mesh-bvh` Setup und `NormalizedGltfModel` (Box3-Skalierung, Bodenkontakt `y = 0`, Schatten, ErrorBoundary/Suspense)
- [x] `MuseumPostProcessing` direkt mit `postprocessing` (`HalfFloatType`), `N8AOPostPass` (`gammaCorrection: false`), `GodraysPass` (`gammaCorrection: false`) und `EffectPass` (`Bloom`, `Vignette`, `SMAA`, `ACES_FILMIC`)
- [x] HDRI-Umgebungslicht, zwei `RectAreaLight`s in durchbrochenen Suedwand-Sprossenfenstern, `sunLight` (2048x2048 Shadow Map), `ContactShadows` und `Chandelier_03`
- [x] Schwebende eckige Staubpartikel und Decken-Plakette unterm Kronleuchter entfernen
- [x] `MeshReflectorMaterial` auf Parkettboden mit `herringbone_parquet`, Salbeiblau-Waende mit `plastered_wall_02`, tiefe 0.25-m-Kassettendecke und echte Bilderrahmen mit Messing-Bilderleuchten
- [x] Zwei weisse Schneemaenner entfernen; Carrara-Marmor-Glasstele + `classical-statue.glb`, `brandenburger-tor.glb`, `marble_bust_01`, `louis-armchair.glb`, `brass_candleholders`, `ClassicConsole_01`, `portland-vase.glb` sowie Samt-Sitzbank platzieren
- [x] Dezente 24-px-Glas/Gold-Hotspots ohne 3D-Kugeln

## Phase 4: First-Person-Museums-Kamera („Mensch im Raum“)
- [x] Linke Maustaste ziehen fuer freien 360-Grad-Rundblick (Yaw & Pitch -70 bis +75 Grad) um Augenposition `Y = 1.65 m`
- [x] Mausrad fuer sanften FOV-Detail-Zoom (`58` bis `26` Grad)
- [x] WASD / Pfeiltasten & Parkett-Klick zum Gehen innerhalb der Raumgrenzen (`X -4.9..4.9`, `Z -3.9..3.9`)
- [x] Sanfte Kamerafahrten zu Stationen inkl. Station 9 (`[-2.3, 1.65, 2.7]` auf `[0.1, 4.2, -0.1]`, FOV 58) mit sofortigem weichem Abbruch bei Nutzersteuerung

## Phase 5: Build, Pruefung & Visuelle Kontrolle im Browser
- [x] `npm.cmd run build` fehlerfrei ausfuehren und 0-Gedankenstriche-Audit + `robots`-Meta-Tag pruefen
- [x] Lokale Preview im Browser mit gezielten Screenshots pruefen (Tageslicht-Uebersicht, Abendlicher Salon + Objektkarte, Station 9 Kassettendecke + Chandelier_03, Raumgrundriss)
- [x] 0 WebGL-/Runtime-/404-Konsolenfehler sowie korrekte Skalierung/Ausrichtung aller 3D-Modelle verifizieren

## Phase 6: Git-Commit & Cloudflare Pages Deploy
- [x] Abgehakte `PLAN.md` finalisieren und sauberen Git-Commit auf `main` erstellen
- [x] Auf Cloudflare Pages deployen (`npx.cmd -y wrangler pages deploy dist --project-name klassizismus-raum --branch main`) und `https://klassizismus-raum.pages.dev` pruefen
