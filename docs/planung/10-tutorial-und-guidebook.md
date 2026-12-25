# 10 - Tutorial & Guidebook

## Onboarding (erstes Spiel)

Kurz und klickbar, 3–5 Schritte:

1. Monster anklicken (Klick-Schaden)
2. Ersten Helden kaufen
3. Zone 1–5 spielen
4. Erster Boss
5. Hinweis auf Prestige (erst, wenn es relevant wird)

- „Überspringen"-Option; Tutorials sind später wiederholbar.

## Kontext-Tutorials

Einmalig beim ersten Freischalten eines Features:

| Auslöser | Beispiel-Inhalt |
|---|---|
| Erster Generator | Was Generatoren tun |
| Erstes Artefakt | Raritäten, Slots, Kopien |
| Erste Expedition | Dauer, Belohnungen, Offline |
| Erste Rune | Sockel, Fusion |
| Erster Boss-Raid | Versuche, Timer, exklusive Drops |
| Erster Welt-Reset | Was bleibt, was geht |

- Technisch: `seenTutorials: string[]` im Save, Trigger-IDs pro Feature.
- Über die Einstellungen zurücksetzbar.

## Guidebook

Nachschlagewerk im Spiel (eigener Screen oder Overlay):

- Grundlagen (Kampf, Zonen, Gold)
- Helden & Skills (Klassen, MP, Krit)
- Prestige & Layer
- Artefakte & Pity
- Runen
- Expeditionen & Crafting
- Boss-Raids
- Welten
- FAQ / Begriffe

- Tooltips können direkt ins passende Guidebook-Kapitel verlinken.
- Inhalte datengetrieben (Markdown/TS-Dateien), damit sie leicht erweiterbar sind.
