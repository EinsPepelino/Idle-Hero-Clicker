# 02 - Prestige-Layer

## Gemeinsames Schema

Jeder Layer ist datengetrieben definiert:

| Feld | Bedeutung |
|---|---|
| Voraussetzung | z. B. X Gesamtvermögen oder Meilenstein |
| Währung | eigene Meta-Währung |
| Gewinn-Formel | z. B. `floor(sqrt(lifetime / X))` |
| Was wird resettet | alles darunter |
| Was bleibt | Währung des Layers, sein Tree, darüberliegende Dinge |
| Freischaltung | jeder Layer muss etwas **Neues** freischalten |

## v1: 3 Layer

### L1 „Rebirth" → Mana

- Voraussetzung: X Gesamtgold
- Gain: `floor(sqrt(lifetimeGold / 1e6))`
- Reset: Zone, Helden, Gold, normale Upgrades
- Mana kauft permanente Produktions-/DPS-Multiplikatoren + L1-Tree

### L2 „Ascension" → Erinnerungen

- Voraussetzung: Meilenstein (z. B. bestimmte Mana-Schwelle)
- Gain: `floor(sqrt(lifetimeMana / 1e4))`
- Reset: Mana und L1-Upgrades/Tree
- Erinnerungen verstärken den Mana-Gewinn + L2-Tree
- Beispiel-Knoten: „behalte 10 % Mana beim Reset"

### L3 „Transcendence" → Grimoire

- Voraussetzung: Meilenstein
- Gain: `floor(log10(lifetimeErinnerungen + 1))`
- Reset: alles darunter
- Grimoire ist die Meta-Währung für Artefakt-Slots, Rerolls, Crafting

## Design-Regeln

- Layer 2/3 öffnen erst nach sinnvoller Spielzeit (Tore über Meilensteine).
- Nicht alles multipliziert – additiv und multiplikativ strikt trennen.
- Jeder Layer besitzt einen eigenen Upgrade-Tree (siehe 04-Knotenmodell in
  `07-technik-und-ordnerstruktur.md`).

## Welt-Reset

Darüber liegt der Welt-/Reise-Layer – siehe [06 - Welten](06-welten.md).
