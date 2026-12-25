# 00 - Überblick

## Spielidee

Idle-/Klicker-Spiel im Browser (Desktop), Fantasy-Mittelalter, inspiriert von
*Frieren*. Man reist als Gilde durch Städte und Länder, besiegt Monster mit
Helden und sammelt Artefakte, Runen und Erinnerungen.

> Hinweis zum Setting: „inspiriert von" ist okay. Bei einer Veröffentlichung
> keine geschützten Charakter-/Ortsnamen 1:1 übernehmen. Alle Namen im Projekt
> sind Platzhalter.

## Kern-Loop

`Monster besiegen → Gold → Helden kaufen/leveln → mehr DPS → tiefere Zonen
→ Prestige-Reset → Layer → Welt-Reset`

## Spielsäulen

| Säule | Dokument |
|---|---|
| Kampfsystem mit Helden, Zonen und Bossen (Clicker-Heroes-Stil) | 01 |
| 3 Prestige-Layer: Mana → Erinnerungen → Grimoire | 02 |
| Upgrade-Trees pro Layer | 02 |
| Artefakt-RNG mit Pity für Legendär/Mythisch | 03 |
| Geheimnisvolles Item nur per Crafting (Stab der Elfin) | 03 / 05 |
| AFK: Gilden-Quests & Expeditionen | 05 |
| Runen als Endgame-RNG | 04 |
| Welten/Reise als großer Reset-Layer | 06 |
| Tutorial, Kontext-Tutorials & Guidebook | 10 |
| Einstellungen | 11 |
| Boss-Raids | 12 |
| Speichersystem (lokal + Datei-Backups) | 13 |
| Feedback-Button | 14 |

## Plattform

- v1: **nur Desktop-Browser** (Maus + Tastatur, Hover-Tooltips)
- Mobile/Touch bewusst später (falls überhaupt)

## Technischer Rahmen

- TypeScript + Vite, UI als DOM (kein Canvas nötig)
- BigNumber-Bibliothek von Anfang an (Zahlen explodieren in Idle-Games)
- Datengetriebene Konfiguration (JSON/TS-Dateien), damit Balancing ohne
  Code-Änderung möglich ist
