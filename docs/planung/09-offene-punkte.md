# 09 - Offene Punkte

Gesammelt aus den bisherigen Planungen – beim Ausarbeiten abhaken.

## Kampfsystem (01)

- [ ] Skill-Liste & konkrete MP-Kosten (erst, wenn die Helden stehen)
- [ ] Helden-Anzahl
- [ ] MP-Regeneration
- [ ] Anzahl Skills pro Held (bis 5?)
- [ ] Krit-Werte pro Klasse (beim Balancing)
- [ ] Zonen-Skalierung (beim Balancing)

## Runen (04)

- [ ] Stufen-Skalierung und Roll-Bereiche feinjustieren
- [ ] Liste der Runenwörter (später)
- [ ] Pity für Runen: ja – genaue Werte, wenn wir Runen bauen

## Expeditionen & Crafting (05)

- [ ] Material-Drop-Tabelle
- [ ] Rezeptwerte und Effekt des Stabs der Elfin
- [ ] Gilden-Gefährten / Party-System?

## Boss-Raids (12)

- [ ] Phasen/Features pro Boss entscheiden
- [ ] Exklusive Drop-Tabelle pro Boss
- [ ] Pity im Raid-Pool? (offen)

## Speichersystem (13)

- [ ] Kompression nötig? (erst prüfen, wenn Save groß wird)

## Technik (07)

- [ ] BigNumber final bestätigen (Empfehlung: break_infinity.js)
- [ ] Pixel-Art-Assets beschaffen/erstellen
- [ ] Audio-Assets: Copyright-freie Musik/SFX suchen

## Erledigt

- [x] Boss-Timer & Retry: 30 s, Rückfall eine Stage, Auto-Wiederholen,
      optionaler Boss-Retry mit Cooldown
- [x] Krit-Chance: individuell pro Held
- [x] Auto-Progress: Vorwärts / Wiederholen / Boss-Retry-Schalter
- [x] Pity: harte Schwellen 75 (Legendär) / 300 (Mythisch), Extra-Item
- [x] Soft-Pity: Legendär ab 50 → 10 % bei 60; Mythisch ab 200 → 5 % bei
      240, 10 % bei 250
- [x] Skills: MP-basiert, DPS- und Support-Skills, klassenabhängiges MP
- [x] Auto-Cast-Prioritäten: 1–5 pro Held und Skill
- [x] Helden: Kauf mit Gold, seltene Varianten aus Expeditionen
- [x] Aktive/passive Helden: max. 3 aktive ausgerüstet
- [x] Welten: RNG-Elemente bleiben, Buffs werden schrittweise freigeschaltet,
      Tree kann Buffs beim Reset öffnen; 4 Städte zum Launch
- [x] Raid-Cooldowns: Sieg 1 h, Niederlage 15 min
- [x] Auto-Backup-Ordner: Design über File System Access API + IndexedDB-Handle
- [x] i18n: Deutsch und Englisch geplant (Deutsch zuerst)
- [x] Grafik-Stil: Pixel-Art
- [x] Test-Framework: Vitest (Unit-Tests in `tests/`)
