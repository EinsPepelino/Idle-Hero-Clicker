# 06 - Welten (Reise-Layer)

## Idee

Ein großer Reset-Layer oberhalb von L1–L3. In unserem Spiel sind die
„Welten" andere **Städte / Länder** – passend zum Reise-Thema.

## Regeln

| Aspekt | Regel |
|---|---|
| Voraussetzung | Stadt abgeschlossen (Grimoire-Meilenstein + Boss-Dungeon) |
| Reset | setzt L0–L3 und deren Trees zurück |
| Bleibt | alles an RNG-/Meta-Elementen: Artefakte, Mythisch-/Geheimnisvoll-Items, Sammlung, Runen, Grimoire-Upgrades |
| Buffs | starten **versiegelt** und werden über die Stadt hinweg wieder freigeschaltet (Siegelsteine, siehe 03); Tree-Knoten können sie direkt beim Reset öffnen |
| Belohnung | **Kartenfragmente** → nächste Stadt freischalten |
| Pro Stadt | eigenes Theme, eigene Generatoren, eigener Artefakt-Pool, höhere Schwierigkeit, evtl. einzigartige Mechanik |

- Schwierigkeit skaliert deutlich (z. B. ×100 Produktion nötig für die
  nächste Stadt), damit sich der Reset lohnt.
- Grimoire-Upgrades bleiben erhalten (wie alle RNG-/Meta-Elemente);
  ihre Buffs werden nach dem Reset schrittweise wieder freigeschaltet.

## Datenmodell (vorbereitet, nicht v1)

```ts
worlds: [{ id, name, theme, difficulty, artifactPool }]
// im Save:
worldIndex: number
```

Damit ist eine Welt einfach eine weitere Layer-Konfiguration und später ohne
Umbau ergänzbar.

## Städte

Ahornhain (Start) → Steinbach → Nordhafen → Weißbrück

**4 Städte zum Launch.** Später denkbar: Eisenfurt → …
