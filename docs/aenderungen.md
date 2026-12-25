# Änderungen – große Content-Erweiterung per Sub-Agents

Datum: 17.12.2026 · Verifikation: `npm test` (103/103 grün), `npm run build` sauber.

## Übersicht

| Datei | vorher | nachher | Änderung |
|---|---|---|---|
| `src/data/upgrades.ts` | 26 Upgrades | **38** | +12 Gold-Upgrades |
| `src/data/tree.ts` | 67 Tree-Knoten | **93** | +26 Knoten (10× L1, 6× L2, 6× L3, 4× L4) + Layout |
| `src/data/artifacts.ts` | 37 Artefakte | **47** | +10 Artefakte |
| `src/data/adventurers.ts` | 16 Abenteurer | **19** | +3 Abenteurer |
| `src/main.ts` | – | – | +3 Portraits für die neuen Abenteurer |

---

## `src/data/upgrades.ts` – +12 Gold-Upgrades

| ID | Name | Effekt | Kosten | Freischaltung |
|---|---|---|---|---|
| `steady-hands` | Ruhige Hände | +25 % Klick | 150 | immer |
| `mana-flow` | Manafluss | +25 % Mana | 250 | immer |
| `lucky-charm` | Glücksbringer | +50 % Gold | 400 | immer |
| `wolf-tactics` | Wolfsrudel-Taktik | +50 % DPS | 800 | Zone 4 |
| `song-of-vigor` | Lied der Stärke | +50 % DPS | 1.200 | Barde Lvl 5 |
| `runic-insight` | Runenkenntnis | +50 % Mana | 6.000 | Runenmeister Lvl 5 |
| `shadow-contract` | Schattenvertrag | ×2 Gold | 8.000 | Schurkin Lvl 10 |
| `dragon-blessing` | Segen der Drachenpriesterin | ×2 Mana | 18.000 | Drachenpriesterin Lvl 5 |
| `grand-ritual` | Erzdruiden-Ritual | ×2 DPS | 30.000 | Erzdruidin Lvl 5 |
| `shadow-crown` | Schattenkrone | ×2 Klick | 60.000 | Schattenfürstin Lvl 5 |
| `eternal-hoard` | Ewiger Hort | ×2 Gold | 100.000 | Zone 12 |
| `world-tree-blessing` | Segen des Weltenbaums | ×3 DPS | 200.000 | Erzdruidin Lvl 10 |

---

## `src/data/tree.ts` – +26 Tree-Knoten

### L1 (Mana-Tree) – +10

| ID | Name | Effekt | Kosten | Voraussetzung | Position |
|---|---|---|---|---|---|
| `l1-gilded-mana` | Vergoldetes Mana | Mana ×1,25 | 5 | Goldene Ader, Mana-Kanal | (-1, 1) |
| `l1-runic-insight` | Runenweisheit | Mana ×1,25 | 6 | Gildenbuch | (-4, 1) |
| `l1-gold-rush` | Goldrausch | Gold ×1,5 | 8 | Glücksbringer | (-2, 2) |
| `l1-ember-touch` | Glutberührung | +5 Klick flach | 4 | Flinke Hände | (2, 1) |
| `l1-arcane-shield` | Arkaner Schild | +5 s Boss-Timer | 7 | Arkane Macht | (3, 0) |
| `l1-war-drum` | Kriegstrommel | +15 DPS flach | 8 | Schlachtruf | (2, 2) |
| `l1-click-fury` | Klickzorn | Klick ×1,5 | 12 | Schneller Schlag | (2, 3) |
| `l1-arcane-reservoir` | Arkanes Reservoir | +2 Mana flach | 12 | Mana-Quelle | (-1, -4) |
| `l1-ancestral-might` | Macht der Ahnen | DPS ×1,5 | 28 | Legendäre Macht, Gabe der Ahnen | (3, -2) |
| `l1-phantom-strike` | Phantomschlag | +5 s Boss-Timer | 18 | Perfekter Schlag | (-1, 4) |

### L2 (Erinnerungs-Tree) – +6

| ID | Name | Effekt | Kosten | Voraussetzung | Position |
|---|---|---|---|---|---|
| `l2-ancient-echo` | Uraltes Echo | Mana ×2 | 12 | Aufstieg der Ahnen | (-1, -4) |
| `l2-treasure` | Erinnerter Schatz | Gold ×2 | 10 | Vermächtnis der Ahnen | (-4, 0) |
| `l2-blade-dance` | Klingentanz | +10 Klick flach | 7 | Erinnerte Klinge | (2, 1) |
| `l2-ancestral-wrath` | Zorn der Vorzeit | DPS ×3 | 16 | Legendäre Erinnerung | (3, -1) |
| `l2-timeless` | Zeitlose Erinnerung | +10 s Boss-Timer | 12 | Titanenerinnerung | (1, 4) |
| `l2-soul-forge` | Seelenschmiede | DPS ×2 | 9 | Erinnerungsmeister, Erinnerte Klinge | (2, 2) |

### L3 (Grimoire-Tree) – +6

| ID | Name | Effekt | Kosten | Voraussetzung | Position |
|---|---|---|---|---|---|
| `l3-omen` | Grimoire der Omen | +20 s Boss-Timer | 12 | Grimoire der Bestien | (1, 3) |
| `l3-forbidden` | Grimoire des Verbots | Mana ×3 | 16 | Grimoire der Ewigkeit | (-2, -3) |
| `l3-hoard` | Grimoire der Schätze | Gold ×5 | 18 | Grimoire des Überflusses | (-4, 0) |
| `l3-shadow` | Grimoire der Schatten | Klick ×5 | 16 | Grimoire des Verderbens | (3, 0) |
| `l3-eternity` | Grimoire des Ewigen Eides | DPS ×5 | 22 | Grimoire der Ewigkeit, Grimoire des Überflusses | (-2, -2) |
| `l3-origin` | Grimoire des Ursprungs | +10.000 Startgold | 24 | Grimoire der Schätze | (-5, 0) |

### L4 (Vermächtnis-Tree) – +4

| ID | Name | Effekt | Kosten | Voraussetzung | Position |
|---|---|---|---|---|---|
| `l4-echo` | Erbe des Echos | Mana ×3 | 5 | Erbe der Magie | (0, -2) |
| `l4-haste` | Erbe der Hast | +3 CPS | 10 | Erbe der Zeit | (0, 2) |
| `l4-titan` | Erbe der Titanen | +30 s Boss-Timer | 6 | Erbe der Klinge | (2, 0) |
| `l4-legacy` | Erbe des Erbes | DPS ×5 | 8 | Erbe der Magie, Erbe des Reichtums | (-1, -1) |

---

## `src/data/artifacts.ts` – +10 Artefakte

| Rarität | Name | Sprite | Effekte |
|---|---|---|---|
| Gewöhnlich | Zerbrochene Linse | 🔍 | Mana +2 % |
| Gewöhnlich | Eisennagel | 🔩 | Klick +2 % |
| Selten | Wanderstiefel | 🥾 | Gold +4 % |
| Selten | Eulenfeder | 🦉 | DPS +4 % |
| Episch | Kristallkugel | 🔮 | Mana +7 % |
| Episch | Dämonenaxt | 🪓 | Klick +7 % |
| Legendär | Drachenauge | 🐉 | Gold +12 % |
| Legendär | Sphäre der Leere | 🕳️ | DPS +12 % |
| Mythisch | Ewige Flamme | 🕯️ | Gold +20 %, DPS +10 % |
| Mythisch | Gezeitenherz | 🌊 | +1 CPS, Mana +10 % |

---

## `src/data/adventurers.ts` – +3 Abenteurer

| ID | Name | Art | Startkosten | Wert/Level |
|---|---|---|---|---|
| `starweaver` | Sternenweberin | DPS | 60.000.000 | 20.000 |
| `chaosknight` | Chaosritter | Klick | 160.000.000 | 50.000 |
| `worldbreaker` | Weltenbrecherin | DPS | 425.000.000 | 130.000 |

Kostenkurve fortgeführt mit Faktor ≈ ×2,65 ab Schattenfürstin (22,5 Mio.).

---

## `src/main.ts`

- Portraits ergänzt: `starweaver` 🌌, `chaosknight` 🔥, `worldbreaker` 🌍.

## Verifikation

- `npm test`: 103/103 Tests grün
- `npm run build`: TypeScript strict + Vite-Build sauber
- Alle bestehenden Einträge unverändert; keine IDs doppelt.

---

# Weitere Änderungen (spätere Runden)

## Spielerlebnis-Verbesserungen

- **Offline-Fortschritt:** Beim Laden wird die Abwesenheit seit dem letzten Speichern nachgespielt (Kampf, Auto-Clicker, Helden, DPS; ab 1 min). Anzeige als „Willkommen zurück"-Toast. Speichert `lastSeenAt` im Spielstand (`src/systems/offline.ts`).
- **Schlafkammer (Offline-Upgrades):** Neue AFK-Währung **Traumstaub** (1 pro Stunde effektiver Offline-Zeit) mit drei Upgrade-Pfaden:
  - *Tiefschlaf*: +2 h Offline-Zeitlimit pro Level (Basis 8 h)
  - *Zeitdehnung*: +25 % Offline-Geschwindigkeit pro Level (2 h AFK = mehr Fortschritt)
  - *Traumgeschenk*: +1 Artefakt-Wurf bei der Rückkehr pro Level
  - Die Schlafkammer zeigt zusätzlich den lebenslang gesammelten Traumstaub (`stats.dreamDustEarned`, `stats.offlineSessions` für Errungenschaften).
- **Stab der Elfin verfeinert:** Das Crafting-Rezept kostet nun zusätzlich **25 Traumstaub** (neues Feld `dreamDustCost` in `src/data/crafting.ts`; Prüfung/Abbuchung in `src/systems/crafting.ts`, Anzeige in der Werkstatt).
- **Leertaste** greift das Monster an (außer in Eingabefeldern).
- **Fenster zusammengefasst:** Bestenliste + Errungenschaften sind jetzt ein Fenster namens **„Hall of Fame“**; Abenteurer, Helden und Gilde teilen sich das neue Fenster **„Gildenhaus“** mit Tab-Leiste oben (Abenteurer | Helden | Gilde) – nur der gewählte Bereich ist sichtbar, kein langes Scrollen nötig.
- **Credits:** Im Stadt-Zentrum gibt es jetzt eine Credits-Karte neben den Einstellungen; das Fenster stellt das Studio **EinsGames** dezent vor (Macher, Technik, Version). Das Spiel heißt jetzt **Idle Hero Clicker** (Browser-Titel, Login und Credits – der große „EinsGames“-Schriftzug wurde durch den Spielnamen ersetzt; Speicher-Schlüssel unverändert, damit keine Spielstände verloren gehen).
- **Fenster-Beschreibungen allgemeiner:** Die Untertitel der Fenster-Karten im Stadt-Zentrum sind jetzt kurz und atmosphärisch statt Inhaltsaufzählungen (z. B. Gildenhaus „Deine Gefährten versammeln sich“, Hall of Fame „Ruhm, Ehre und große Taten“, Werkstatt „Aus Rohstoffen Großes schmieden“). Die alten Hub-Einträge entfallen entsprechend.
- **Artefakt-Index-Tooltips:** Beim Hovern (oder Fokussieren) eines Items im Artefakt-Index erscheinen die Stat-Boni als Tooltip – bei besessenen Items inkl. Fusions-Skalierung.
- **Porträts & Werkstatt-Fix:** Die 11 neuen Abenteurer ab Sturmruferin haben jetzt eigene Porträt-Emojis (statt generischem 🧑); Werkstatt-Rezeptschilder laufen nicht mehr über (Text umbrechen, Button feste Breite) und die Holzfläche hinter den Schildern wurde entfernt.
- **Konto-System (Server):** Einfaches Login mit Benutzername/Passwort über den Spiel-Server (`npm run server`, Port 3210): Konten mit scrypt-Passwort-Hashes und Spielstände liegen serverseitig unter `server/data/saves/<benutzer>/` (eigener Ordner pro Konto mit Haupt-JSON; zusätzlich rotieren dort alle 2 Minuten die letzten 3 Sicherungen `*.bak1–3.json`, ältere werden durch neuere ersetzt), der Client hält ein Session-Token. Spielstände werden beim Start mit dem Server synchronisiert (der neuere Stand gewinnt per `savedAt`, verglichen anhand eines Start-Snapshots, damit Autosaves den Abgleich nicht verfälschen; ein frischer/leerer lokaler Stand überschreibt einen Server-Stand nie) und bei jedem Autosave hochgeladen; lokal bleibt zusätzlich ein Konto-Cache (Namensraum-Trennung in `src/systems/save.ts`) für Offline-Modus. Ein alter globaler Spielstand wird beim ersten Login automatisch auf den Server übernommen. Oben rechts zeigt ein Chip den Benutzernamen, daneben „Abmelden“. Wichtig: ohne angemeldetes Konto läuft kein Spielstand (Sperrbildschirm); Freunde erreichen den Server über die IP des Host-Rechners (Port 3210 muss erreichbar sein). Zusätzlich führt der Server eine Betreiber-Datei `server/data/passwoerter.txt` (Benutzername : Passwort, eine Zeile pro Konto) – nur lokal, per `.gitignore` vom GitHub-Umzug ausgeschlossen –, damit vergessene Passwörter nachgeschlagen werden können; gelöschte Konten werden aus der Datei entfernt.
- **Tägliche Belohnung:** Einmal pro Kalendertag abholbar (Schlafkammer; Login-Hinweis-Toast): Gold = 30 Min. deiner aktuellen Goldrate × Tagesstufe, Traumstaub = Tagesstufe, Tag 3: +1 Ticket, Tag 7: +3 Tickets. Aufeinanderfolgende Tage bauen die Serie auf (Zyklus 7 Tage), ein verpasster Tag startet neu. System in `src/systems/daily.ts`.
- **Errungenschafts-Bonus & Profil:** Jede freigeschaltete Errungenschaft gibt dauerhaft **+1 % auf alle Werte** (Anzeige in der Hall of Fame). Errungenschaften schalten Profil-Titel frei (Neuling → Abenteurer → Veteran → Gildenheld/Bossjäger → Legende → Mythos → Ikone → Perfektionist; exklusiv für das Dev_Tests-Konto: 🧪 Tester), die man im Profil der Hall of Fame direkt auswählen kann – sie erscheinen im Konto-Chip oben und in der Bestenliste, zusammen mit dem wählbaren Lieblingshelden (Avatar im Profil). Das Profil zeigt auch die Anzahl der Login-Tage (einzigartige Kalendertage mit Anmeldung, wird beim Start einmal pro Tag gezählt – nicht das Konto-Alter).
- **Early-Game-DPS & Kampfbereich-Leiste:** DPS bekommt bis Zone 150 einen linear ausfadenden Boost (Zone 1 ≈ ×5, Zone 75 ×3, ab Zone 150 ×1; `earlyGameDpsMultiplier`). Im Kampfbereich gibt es jetzt eine Auto-Play-Leiste (Auto-Weiter/Wiederholen, Boss-Retry); Klicks/s und **Auto-Save-Countdown** (💾-Chip, zählt zum nächsten 15-Sekunden-Autosave herunter) stehen oben in der Topbar neben dem Konto/Abmelden.
- **Zonen-Pfeile haltbar:** Die Pfeile zum Zonenwechsel im Kampfbereich lassen sich gedrückt halten und wiederholen dann schnell (nach 350 ms alle 70 ms), statt jeden Schritt einzeln zu klicken.
- **Dev-Konsole:** In der Dev-Leiste gibt es jetzt ein Konsolenfeld (Enter oder OK führt aus) mit den Befehlen `set-zone <Zahl>` (setzt die aktuelle Zone, z. B. zum Testen der neuen Gebiete ab Zone 201) und `set-dps <Zahl+Suffix>` (setzt die Gesamt-DPS, z. B. `set-dps 25Ocd` mit Suffix-Notation T, Qa, …, Ocd) sowie `set-gold <Zahl+Suffix>` (setzt das Gold-Guthaben, z. B. `set-gold 1T`). `help` listet die Befehle. Die Dev-Leiste ist dafür übersichtlicher gestaltet (Gruppen mit Icons, Button-Raster, eigene Konsolen-Zeile). Mit aktivierten Dev-Tools sind im Artefakt-Index auch geheimnisvolle Items sichtbar, die man sonst erst nach dem Finden sieht. Aktivierbar sind die Dev-Tools nur auf dem Konto `Dev_Tests` – bei anderen Konten zeigt der richtige Code eine Sperr-Hinweis-Meldung und ein gespeicherter Dev-Status wird beim Laden abgeschaltet.
- **Bestenliste:** Neuer Bereich im Stadt-Zentrum zeigt die höchste je erreichte Zone aller Konten (Server-Endpunkt `GET /api/leaderboard`, sortiert nach Rekord-Zone, dann Reisen; Testkonto `Dev_Tests` ist ausgeblendet). Dafür trackt der Spielstand jetzt `stats.highestZone` (übersteht Prestige-/Stadt-Resets; alte Saves werden aus `maxZone` migriert) und lädt den Stand beim Öffnen/Aktualisieren frisch vom Server.
- **Expeditionen neu balanciert:** Gold-Belohnungen sind jetzt Prozent der aktuellen Goldrate pro Minute (50–600 % je nach Expedition × Dauer; die 15-minütige Ruinen-Expedition zahlt pro Minute 5× und gesamt 25× so viel wie die 3-minütige Wald-Expedition), alle Expeditionen haben DPS-Voraussetzungen, die etwa alle 50 Zonen eine neue Expedition freischalten (Ruinen ab 1.00M DPS ≈ Zone 50, Küstenwache ab 1.00T DPS ≈ Zone 100 … Tiefenabgrund ab 5.00Sxd DPS ≈ Zone 400; Eldoriah ab 10.00Ocd DPS ≈ Zone 450). Elfenstaub gibt es **nur noch** in der neuen Expedition **Eldoriah** (24 h, 5 Artefakte + 1 Elfenstaub, erst ab 10 Ocd DPS); die anderen Expeditionen geben stattdessen Essenzen der jeweiligen Gebiete.

## Errungenschaften (127 Stück, 18 Kategorien)

- System mit Datenmodell, Toast-Popup und eigenem Bereich im Stadt-Zentrum.
- Kategorien: Gegner, Bosse, Zonen, Prestige, Artefakte, Raids, Städte, Spielzeit, Abenteurer, Helden, Trees, Expeditionen, Fusion, Gold, Traumstaub, Versteckt, Sammler, Abschluss.
- **Traumstaub/Schlafkammer (14 neue):** Lebenszeit-Stufen (1/10/50/200/500 gesammelter Traumstaub), gleichzeitig halten (25/100), Traum-Upgrade-Level (1/10/alle 19), Offline-Sessions (1/10/50) und „Vollendet“ für den mit Traumstaub verfeinerten Stab der Elfin.
- **All-Achievements-Achievement** („Alles erreicht") – zählt sich selbst dabei aus.
- Meta-Stufen (5–50 freigeschaltete Erfolge) und versteckte Dev-Errungenschaft (auch bei **falschem Code** freigeschaltet).
- Fenster mit Gesamt-Fortschrittsbalken, gruppierten Kategorie-Schildern und Mini-Balken je Erfolg.

## Weitere Reset-Layer

- **L5 „Ruhm"** (ab Stadt 1): Baum mit einzigartigen Vorteilen (u. a. +1 Artefakt-Slot, +25 Start-Zonen).
- **L6 „Mythos"** (ab Stadt 3): Baum mit u. a. ×10 Gold, ×5 Mana, +120 s Boss-Zeitlimit.
- Städte tragen Frieren-inspirierte Namen (Äußerst, Vorig, Grafschaft Granat, Riegel, Waal, Ende …), Anforderungen steigen pro Stadt (+50 Zonen), jede Stadt gibt dauerhaft ×2 auf Währungen und ×1,5 auf DPS/Klick.

## Weitere Systeme

- **Helden:** 15 Helden mit Raritäten, Passiv-Buffs, Synergien, 1–3 Fähigkeiten (MP + Cooldowns), Rekrutierung über Tickets, Quest-Helden.
- **Designs:** getrennte Kategorien Farbe / Stil / Schriftart / Kampfbereich, Farbfelder mit Gedrückt-Halten, Gesamt-Designs („Loot Loop") inkl. CRT-Look.
- **Standard-Design „Loot Loop“:** Neue Spiele starten mit dem Gesamt-Design Loot Loop (Pixel-Stil/-Schrift, Dungeon-Kampfbereich). Bestehende Saves mit noch unveränderten Standard-Einstellungen werden beim Laden automatisch umgestellt; eigene Design-Wahlen bleiben erhalten.
- **Loot-Loop-Grafik-Update (Kampfbereich):** Spinnennetze in den oberen Ecken (inkl. kleiner Spinne links), schwebende Staubpartikel im Fackellicht, Moosflecken/Vignette auf dem Steinboden, weicherer Fackel-Hof und tieferer Monster-Schatten. Zusätzlich reichhaltigere Texturen: Stein mit Sprenkel, Ast-Rissen und Moos (`src/core/stone-texture.ts`), Holz mit heller Maserung, Knotenringen und Kratzern (`src/core/wood-texture.ts`). Deko nur im Loot-Loop-Design sichtbar. (Ranken wurden auf Wunsch wieder entfernt.)
- **Effekt-Animationen:** Zentrales Overlay (`#fx-overlay` in `src/main.ts`, Styles in `src/styles/main.css`): Beim **Crafting** schlägt ein Hammer dreimal auf den Amboss (Funken, glühendes Werkstück, „Geschmiedet: …“-Text, Hammersound). Beim **Artefakt-Ziehen** rüttelt eine Truhe, der Deckel klappt auf und ein weicher Lichtkegel in der Seltenheitsfarbe des höchsten gezogenen Artefakts (Gewöhnlich grau → Mythisch pink; Geheimnisvoll als animierter Regenbogen über Lichtkegel, Halo, Lichtspill und Farbtext) leuchtet aus der Öffnung – bewusst ohne Item-Sprite und ohne Hintergrund-Rechteck; bei ×10 erscheint der beste Fund als Text. Beide Szenen stehen auf einer dunklen Plakette (Amboss aus einzeln schattierten Flächen statt einer Komplettfüllung, Deckel massiv gefüllt – gut erkennbar auf grauem Grund). Neue Sounds „hammer“/„chest“ (`src/core/audio.ts`). Bei `prefers-reduced-motion` bleiben beide Animationen aus. Hammerkopf steht im 90°-Winkel zum Stiel. Dev-Tool-Button „Myst. Artefakt“ gibt ein zufälliges ziehbares geheimnisvolles Artefakt (nur Dev-Tools, inkl. Truhen-Animation).
- **Zahlenformate** (Suffixe, wissenschaftlich, klassisch) inkl. Guidebook mit Tutorials und Suffix-Liste.
- **Chiptune-Sounds** (Web Audio): Klick-, Krit-, Kauf-, Münz-, Boss- und Reise-Töne plus Hintergrundmusik. Die Musik nutzt einen Lookahead-Scheduler (Noten werden 0,6 s im Voraus nach der Audio-Uhr geplant), damit sie bei UI-Klicks/Re-Renders nicht mehr kurz aussetzt.
- **Drops & Crafting:** Regions-Essenzen, gegnerspezifische Drops, neue Rezepte, Phönix-Elitegegner (2–5 Phönixasche), Sternensplitter in höheren Expeditionen.

## Inhaltspaket „+50 % Content“

- **Abenteurer:** 22 → 33 (+11: Sturmruferin, Runenkaiser, Zeittänzerin, Drachenlord, Mondpriesterin, Schattenkaiser, Sternenkönigin, Chaosmagier, Weltensängerin, Gipfelstürmer, Urhexe).
- **Kampf:** +32 Monster (88 → 120) und +11 Bosse (38 → 49) über alle 8 Gebiete; zusätzlich 15 neue Monster-Modelle für die Gebiete bis Zone 75 (`src/data/monster-models.ts`).
- **Helden:** 15 → 23 (+8: Falkner, Piratenkapitänin, Sturmrufer, Schatzmeisterin, Frostwächterin, Drachenreiter, Sonnenpriesterin, Leerenritter; inkl. Raritäten, Synergien und 3. Fähigkeit beim Leerenritter).
- **Artefakte:** 47 → 70 (+23: 8 gewöhnlich, 6 selten, 5 episch, 3 legendär, 1 mythisch – keine neuen geheimnisvollen).
- **Errungenschaften:** 85 → 127 (+42 Endgame-Stufen, u. a. Collector bis 115, Zone 1000, 25 Mio. Monster, Helden 20, Traumstaub 2000).
- **Raid-Bosse:** 16 → 24 (+1 pro Gebiet, HP an die Gebietsskalierung angepasst).
- **Expeditionen:** 6 → 9 (Küstenhöhlen 45 min, Himmelsruinen 2 h, Tiefenabgrund 6 h).
- **Crafting:** 6 → 9 Rezepte (Flammenkelch, Manakristall, Goldkrone mit 10 Traumstaub als Zusatzkosten).
- **Gold-Upgrades:** +6 Endgame-Upgrades (Titanenkraft bis Urfluch, Voraussetzungen über neue Abenteurer).
- **Prestige-Trees:** +12 Knoten (je 2 pro Layer L1–L6, inkl. neuer Knoten in den bisher kleinen L5/L6-Bäumen; Positionen kollisionsfrei).
- **QoL:** Bestätigungsdialoge vor allen sechs Prestige-Resets (mit der jeweiligen Belohnung), damit kein versehentlicher Reset mehr möglich ist. (Massenkauf x1/x5/x25/x100/Max für Abenteurer existierte bereits.)
- **Stadt-Boni (gegen die Zone-375-Wand):** 6 neue Stadt-Tree-Knoten (Faust der Städte, Doppelfaust, Herrschaft der Städte, Vergoldete Straßen, Sternenkrone, Tor ins Endlose) und 3 neue levelbare Stadt-Upgrades (Faust/Klick, Übermacht/DPS, Fernstraßen/Startzonen) – alle gegen Karten-Fragmente aus Stadt-Reisen. Zusätzlich 5 `minCity`-gesperrte Knoten in Ruhm-/Mythos-Bäumen (ab Stadt 2–5: Leuchtfeuer, Handelsstern, Faust des Ruhms, Mythos-Macht, Endlose Mythen), die mit jeder weiteren Stadt stärkere Boni freischalten.
- **Neue Gebiete 201–475+:** 12 neue Gebiete (Aschenfelder, Kristalltiefe, Sturmspitzen, Mondruinen, Versunkener Hafen, Obsidianfestung, Leerenriss, Titanenreich, Sternenkrone, Endtor, Morgensplitter, Das Unendliche Meer ab 476) mit je 6 Monstern und 2 Bossen, je einer Gebiets-Essenz als Drop, 16 speziellen Monster-Drops (u. a. Leerenkristall, Titankern, Blitzfeder) und je einem Raid-Boss. Das Ödland endet jetzt bei Zone 200.
- **Neue Crafting-Rezepte:** Sonnenklinge, Erzmagierstab, Sturmhandschuh, Titanenherz, Schattenmantel und Drachenauge (mit den Essenzen/Spezialdrops der neuen Gebiete).
- **Stab der Elfin angepasst:** Kein Zonen-Gate mehr, dafür Zutaten aus den Zonen 300–450 (Obsidian-Essenz, Leerenkristall, Titankern, End-Essenz) plus 25 Elfenstaub, 15 Grimoire + 40 Traumstaub – dafür deutlich stärkere Buffs (DPS +80 %, Gold/Mana/Klick je +60 %, +5 Klicks/s statt +40/+30/+30/+30/+2). Elfenstaub ist jetzt außerdem ein globaler Drop: 1 zu 1.000.000 von jedem Monster (`ELF_DUST_DROP_CHANCE` in `src/data/drops.ts`, gewürfelt in `rollDrops`); Expeditionen geben weiterhin Elfenstaub als Reward.

## Verifikation (aktueller Stand)

- `npm test`: **183/183 Tests grün**
- `npm run build`: sauber

