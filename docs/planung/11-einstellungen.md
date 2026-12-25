# 11 - Einstellungen

## Audio

- Musik-Lautstärke
- SFX-Lautstärke
- Stummschalten (Master)

## Sprache

- Ziel: **Deutsch und Englisch**
- Deutsch zuerst, Englisch als zweiter Durchgang
- Sprache umschaltbar ohne Neustart

## Darstellung

- UI-Größe / Skalierung
- Reduzierte Animationen
- Number-Format (`1.23M` vs. wissenschaftlich)
- Kontrast / Farbschema (optional)

## Spiel

- Auto-Progress-Standardmodus (Vorwärts / Wiederholen)
- Auto-Cast an/aus
- Auto-Save-Intervall
- Tutorials zurücksetzen

## Daten

- Export / Import (JSON)
- Auto-Backup-Ordner (File System Access API, siehe 13)
- Backup-Slots anzeigen / wiederherstellen
- Spielstand zurücksetzen (mit Bestätigung)

## Sonstiges

- Feedback (siehe 14)
- Credits
- Version / Changelog

Einstellungen werden im Save bzw. separat in `localStorage` persistiert.
