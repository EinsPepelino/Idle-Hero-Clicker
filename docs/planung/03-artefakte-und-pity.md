# 03 - Artefakte & Pity

## Raritäten

| Rarität | Gewicht |
|---|---|
| Gewöhnlich | 62 % |
| Selten | 26 % |
| Episch | 9,5 % |
| Legendär | 2 % |
| Mythisch | 0,5 % |
| Geheimnisvoll | **nicht im RNG-Pool** (nur Crafting) |

- **Mythisch:** vorerst genau 3 Gegenstände (Platzhalter: Sternenklinge,
  Flammengrimoire, Schattenmantel)
- **Geheimnisvoll:** genau 1 Gegenstand – **Stab der Elfin** (siehe Crafting in
  `05-expeditionen-und-crafting.md`)

## Pity-System

| Rarität | Pity-Schwelle |
|---|---|
| Legendär | **75** |
| Mythisch | **300** |

### Regeln

1. Jeder Wurf erhöht beide Zähler um 1.
2. Erreicht ein Zähler seine Schwelle → das Item dieser Rarität wird
   **zusätzlich** zum normal gerollten Item vergeben, Zähler zurück auf 0.
3. Bekommt man auf natürlichem Weg ein Item dieser Rarität → Zähler ebenfalls
   zurück auf 0.
4. Beide können im selben Wurf auslösen → beide Extras plus das gerollte Item.

### Beispiel

Zähler: Legendär 74, Mythisch 150. Nächster Wurf rollt „Selten" → Legendär
erreicht 75 → man erhält das „Selten"-Item **und** ein Legendär-Item extra.
Legendär-Zähler = 0, Mythisch = 151.

### Soft-Pity

| Rarität | Start | Verlauf | Maximum | Hard-Pity |
|---|---|---|---|---|
| Legendär | 50 | 50→60 linear 2 % → 10 % | 10 % | 75 |
| Mythisch | 200 | 200→240 linear 0,5 % → 5 %, 240→250 linear 5 % → 10 % | 10 % | 300 |

- Nach dem Maximum bleibt die Chance, bis die Rarität droppt oder die
  Hard-Pity greift.
- Die erhöhte Chance wird anteilig von den niedrigeren Raritäten abgezogen
  (Summe bleibt 100 %).
- Bewusst großzügig: Man soll nicht komplett verzweifeln.

### Balancing-Notizen

- Legendär: 2 % → Erwartungswert 50 Würfe; Soft-Pity ab 50; Hard-Pity 75
- Mythisch: 0,5 % → Erwartungswert 200 Würfe; Soft-Pity ab 200; Hard-Pity 300
- Ab 10 % Chance ist die Hard-Pity fast nur noch Sicherheitsnetz.

## Item-Aufbau

- Feste **Basis-Stats** pro Gegenstand.
- **Kopien stapeln:** Rang = Anzahl Kopien.
  Effekt = `Basis × (1 + 0,25 × (Rang − 1))`.
- Ein Gegenstand = ein Equip-Slot, der Rang erhöht nur dessen Effekt.
- Slots starten bei 2; weitere über Grimoire/Tree.

## Welt-Reset & „Siegel"

- Artefakte, Mythisch-/Geheimnisvoll-Items und die Sammlung **bleiben** über
  einen Welt-Reset hinweg erhalten.
- In der neuen Stadt sind alle Item-Buffs **versiegelt**.
- Drei „Siegelsteine" pro Stadt (Boss, Zone X, Gildenaltar) → je ~33 % der
  Buffs werden wieder aktiviert, bis 100 %.
- Ziel: alte Sammlung bleibt wertvoll, ohne die neue Stadt trivial zu machen.
