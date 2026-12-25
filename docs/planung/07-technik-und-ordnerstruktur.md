# 07 - Technik & Ordnerstruktur

## Stack

- **TypeScript + Vite**
- UI als **DOM** (HTML/CSS) – kein Canvas nötig
- **BigNumber**: `break_infinity.js` (Empfehlung, siehe unten) von Anfang an
- Datengetrieben: Balancing in Konfigurationsdateien, nicht im Code

## BigNumber: break_infinity.js vs. decimal.js

| | break_infinity.js | decimal.js |
|---|---|---|
| Zweck | speziell für Idle-/Incremental-Games | Allzweck-Hochpräzisions-Arithmetik |
| Intern | Mantisse + Exponent (≈ `1.23e456`) | Dezimalzahl mit konfigurierbarer Präzision |
| Geschwindigkeit | sehr schnell, leichtgewichtig | langsamer, speicherintensiver |
| Genauigkeit | ~15–17 signifikante Stellen, dafür riesige Exponenten | beliebig genau, auch in den unteren Stellen |
| Ideal für | DPS-, Gold- und HP-Berechnungen im Tick | Finanz-/Wissenschafts-Berechnungen |

Empfehlung: `break_infinity.js` (oder der Nachfolger `break_eternity.js` für
noch größere Zahlen). Letzte Nachkommastellen sind in einem Idle-Game
irrelevant – wichtig sind riesige Zahlen und Tempo.

## Sprache (i18n)

- Ziel: **Deutsch und Englisch**.
- Deutsch zuerst vollständig, Englisch als zweiter Durchgang.
- Texte datengetrieben (z. B. `src/data/i18n/de.ts` / `en.ts`, Ordner später).
- Sprache umschaltbar ohne Neustart.

## Grafik & Audio

- Grafik: **Pixel-Art**; Assets müssen beschafft/erstellt werden.
- Audio: zuerst Copyright-freie Musik/SFX; für die private Testphase
  reicht provisorische Musik.

## Module

- `src/core/` – `state.ts`, `tick.ts`, `multipliers.ts`
- `src/systems/` – `combat.ts`, `prestige.ts`, `upgrades.ts`, `artifacts.ts`,
  `pity.ts`, `runes.ts`, `expeditions.ts`, `crafting.ts`, `worlds.ts`, `save.ts`
- `src/data/` – `heroes.ts`, `upgrades.ts`, `artifacts.ts`, `runes.ts`,
  `expeditions.ts`, `crafting.ts`, `worlds.ts` (i18n-Texte später unter
  `src/data/i18n/`)
- `src/ui/screens/` – Haupt, Prestige, Trees, Artefakte, Gilde, Werkstatt,
  Reise, Guidebook, Boss-Raids, Feedback, Einstellungen
- `src/ui/components/` – wiederverwendbare UI-Bausteine
- `src/styles/` – CSS
- `tools/balance-sim/` – Node-Skript zur Simulation der Formeln
- `tests/` – Unit-Tests (Formeln, Pity, Save-Migration)

## Multiplikator-Pipeline

```
Basisproduktion
→ + additive Boni
→ × Generator-Multiplikatoren
→ × globale Upgrades
→ × Prestige-Multiplikatoren
→ × Artefakt-Stats
→ = Endproduktion
```

Es gibt genau **einen** Rechner (`computeProduction()`); UI und Logik fragen
nur an.

## Save-System

- Versioniertes JSON in `localStorage`, mit `version`-Feld + Migrationen.
- Export/Import als Text.
- Speichern alle 10–30 s und beim Schließen.
- Details: siehe `13-speichersystem.md`.

Grobes Zustandsmodell:

```ts
{
  version: 1,
  currencies: { gold, mana, erinnerungen, grimoire, kartenfragmente },
  lifetime:   { gold, mana, erinnerungen },
  combat:     { zone, monsterHp, heroLevels: {...}, clickDamage },
  upgrades:   { [id]: { level } },
  trees:      { l1: [...], l2: [...], l3: [...] },
  artifacts:  [{ id, rarity, copies, stats: [{ type, value }] }],
  slots: 2,
  pity:       { legendary: 0, mythic: 0 },
  materials:  { [id]: number },
  expeditions: [{ id, startedAt, endsAt }],
  crafted:    [...],
  worldIndex: 0,
  meta:       { lastSave, playtime }
}
```

## Offline-Berechnung

`jetzt − letzterSpeicherzeitpunkt`:

- gedeckelt (z. B. 8 h, per Tree verlängerbar)
- Produktion in groben Schritten anwenden
- **abgeschlossene Expeditionen** ebenfalls nachziehen
- Prestige-Schwellen dabei prüfen

## Ordnerstruktur

```
Game of the Century/
├── opencode.jsonc
├── README.md
├── docs/
│   └── planung/          ← alle Design-Dokumente
├── public/
│   └── assets/           ← Sprites, Sounds, Icons
├── src/
│   ├── core/
│   ├── systems/
│   ├── data/
│   ├── ui/
│   │   ├── screens/
│   │   └── components/
│   └── styles/
├── tests/
└── tools/
    └── balance-sim/
```
