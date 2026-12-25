# 01 - Kampfsystem

## Grundprinzip (Clicker Heroes / Tap Titans)

- Eine Zone besteht aus **10 Monstern**.
- Jede **5. Zone** ist ein **Boss** mit **30 s Zeitlimit**.
- Nach geschaffter Zone schreitet das Spiel voran – abhängig vom
  Auto-Progress-Modus (siehe unten).
- **Klick-Schaden** (aktiv) trifft das aktuelle Monster; Helden kämpfen
  automatisch (DPS).
- Gold aus Kills → Helden kaufen und leveln.
- Helden haben Kostenwachstum (`× ~1.07` pro Level).

## Boss-Regeln

- Boss nicht in 30 s besiegt → **Rückfall auf die vorige Stage**
  (Boss auf Stage 10 → wieder Stage 9).
- Danach schaltet **Auto-Progress automatisch auf „Wiederholen"**.
- Ausnahme: Ist **„Boss automatisch versuchen"** aktiv, wird der Boss
  stattdessen mit kurzer Abklingzeit (5–10 s) erneut versucht.
- Der Modus bleibt so, bis der Boss besiegt ist oder der Spieler selbst
  umstellt.

## Auto-Progress-Modi

| Modus | Verhalten |
|---|---|
| Vorwärts | nach Stage-Clear zur nächsten Stage |
| Wiederholen | bleibt auf der Stage, farmt Gold/Drops |
| Boss automatisch versuchen | eigener Schalter, unabhängig von Vorwärts/Wiederholen |

## Helden

**Begriff:** Passive Einheiten heißen **Abenteurer**, aktive Einheiten mit
Skills heißen **Helden** (später).

- Kauf mit Gold (wie in Clicker Heroes), Leveln erhöht DPS.
- **Seltene Varianten** regulärer Helden droppen aus Expeditionen
  (siehe `05`), mit eigenen Stats/Skills; Duplikate → Rang-Upgrade.
- **Passive Helden** erhöhen die DPS, **aktive Helden** besitzen Skills.
  Es können bis zu **3 aktive Helden** ausgerüstet werden.

### Klassen (Platzhalter)

| Klasse | Besonderheit |
|---|---|
| Krieger | wenig MP, robust, solide DPS |
| Magier | viel MP, starke Skills |
| Assassine | hohe Krit-Chance |
| Kleriker | Support (Heilung/Buffs) |
| Bogenschütze | mittlere Werte, Fernkampf |

- **Krit-Chance ist individuell pro Held** (Assassine hoch, Krieger
  niedrig), inkl. eigenem Krit-Multiplikator. Werte im Helden-Tooltip
  sichtbar.

## Skills & MP

- Skills kosten **MP**; der Standardangriff ist kostenlos.
- MP-Pool pro Held, klassenabhängig (Krieger wenig, Magier viel).
- Zwei Kategorien:
  - **DPS-Skills** (Schaden, Burst)
  - **Support-Skills** (Buffs, Heilung, Schilde)
- **Auto-Cast** mit einstellbarer Priorität pro Held und Skill
  (**1–5**, 1 = höchste Priorität), damit es idle-tauglich bleibt.
- Ob ein Held wirklich 5 Skills braucht, klären wir, wenn die Helden stehen.

## Platzhalter-Formeln (Balancing später, per Simulation prüfen)

```
Monster-HP   HP(zone, monster) = 10 × 1.55^(zone-1) × (1 + 0.1 × monster)
Boss         HP × 5, 30 s Timer
Gold-Kill    HP × 0.02 × Gold-Multiplikatoren
Heldenkosten base × 1.07^level
```

## Zonen-Skalierung

- Anfangs leicht, später langsamer.
- Es soll **Grind-Wände** geben, die zum nächsten Prestige-Reset drängen.
- Feinjustierung über `tools/balance-sim` (beim Balancing).

## Noch auszuarbeiten

- [ ] Skill-Liste & konkrete MP-Kosten (erst, wenn die Helden stehen)
- [ ] Helden-Anzahl
- [ ] MP-Regeneration
- [ ] Anzahl Skills pro Held (bis 5?)
- [ ] Krit-Werte pro Klasse (beim Balancing)
- [ ] Zonen-Skalierung (beim Balancing)
