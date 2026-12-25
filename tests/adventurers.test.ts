import { describe, expect, it } from "vitest";

import { ADVENTURER_COST_GROWTH } from "../src/data/adventurers";
import { CLICK_CRIT_MULTIPLIER } from "../src/data/combat";
import {
  adventurerCost,
  adventurerCostForLevels,
  adventurerMilestoneMultiplier,
  adventurerValue,
  buyAdventurerLevel,
  buyAdventurerLevels,
  clickDamage,
  earlyGameDpsMultiplier,
  maxAffordableLevels,
  plannedLevels,
  rollClickDamage,
  totalDps,
} from "../src/systems/adventurers";
import { createInitialState } from "../src/systems/combat";

describe("adventurerCost", () => {
  it("wächst mit dem Level", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    const base = swordsman.costBase;

    expect(adventurerCost(swordsman)).toBe(base);

    swordsman.level = 1;
    expect(adventurerCost(swordsman)).toBeCloseTo(base * ADVENTURER_COST_GROWTH);
  });
});

describe("adventurerValue", () => {
  it("liefert Klick-Schaden bzw. DPS je nach Art", () => {
    const state = createInitialState();
    const swordsman = state.adventurers.find((a) => a.kind === "click")!;
    const mage = state.adventurers.find((a) => a.kind === "dps")!;

    swordsman.level = 3;
    mage.level = 2;

    expect(adventurerValue(swordsman)).toBe(3);
    expect(adventurerValue(mage)).toBe(3); // 2 × 1.5
  });

  it("nutzt den Wert pro Level des jeweiligen Abenteurers", () => {
    const state = createInitialState();
    const archer = state.adventurers.find((a) => a.id === "archer")!;

    archer.level = 2;
    expect(adventurerValue(archer)).toBe(8); // 2 × 4
  });

  it("verdoppelt den Wert alle 5 Level (Meilenstein)", () => {
    const state = createInitialState();
    const swordsman = state.adventurers.find((a) => a.id === "swordsman")!;

    swordsman.level = 4;
    expect(adventurerValue(swordsman)).toBe(4);

    swordsman.level = 5;
    expect(adventurerMilestoneMultiplier(swordsman)).toBe(2);
    expect(adventurerValue(swordsman)).toBe(10); // 5 × 1 × 2

    swordsman.level = 10;
    expect(adventurerMilestoneMultiplier(swordsman)).toBe(4);
    expect(adventurerValue(swordsman)).toBe(40); // 10 × 1 × 4
  });
});

describe("clickDamage & totalDps", () => {
  it("summiert die Beiträge der Abenteurer", () => {
    const state = createInitialState();
    const swordsman = state.adventurers.find((a) => a.kind === "click")!;
    const mage = state.adventurers.find((a) => a.kind === "dps")!;

    swordsman.level = 2;
    mage.level = 1;

    expect(clickDamage(state)).toBe(1 + 2);
    expect(totalDps(state)).toBeCloseTo(1.5 * earlyGameDpsMultiplier(state));
  });

  it("Early-Game-Boost fadet bis Zone 150 auf ×1 aus", () => {
    const state = createInitialState();

    state.maxZone = 1;
    expect(earlyGameDpsMultiplier(state)).toBeCloseTo(4.97, 2);
    state.maxZone = 75;
    expect(earlyGameDpsMultiplier(state)).toBeCloseTo(3);
    state.maxZone = 100;
    expect(earlyGameDpsMultiplier(state)).toBeCloseTo(7 / 3, 2);
    state.maxZone = 150;
    expect(earlyGameDpsMultiplier(state)).toBe(1);
    state.maxZone = 500;
    expect(earlyGameDpsMultiplier(state)).toBe(1);
  });
});

describe("buyAdventurerLevel", () => {  it("kauft nur mit genug Gold", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;

    expect(buyAdventurerLevel(state, swordsman.id)).toBe(false);
    expect(swordsman.level).toBe(0);

    state.gold = 1000;
    expect(buyAdventurerLevel(state, swordsman.id)).toBe(true);
    expect(swordsman.level).toBe(1);
    expect(state.gold).toBeLessThan(1000);
  });

  it("gibt bei unbekannter ID false zurück", () => {
    const state = createInitialState();
    expect(buyAdventurerLevel(state, "unknown")).toBe(false);
  });
});

describe("Mehrfach-Käufe", () => {
  it("berechnet die Gesamtkosten mehrerer Level", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    const base = swordsman.costBase;

    expect(adventurerCostForLevels(swordsman, 1)).toBeCloseTo(base);
    expect(adventurerCostForLevels(swordsman, 2)).toBeCloseTo(
      base + base * ADVENTURER_COST_GROWTH,
    );
  });

  it("kauft mehrere Level auf einmal", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    state.gold = 1e6;

    expect(buyAdventurerLevels(state, swordsman.id, 5)).toBe(true);
    expect(swordsman.level).toBe(5);
    expect(state.gold).toBeLessThan(1e6);
  });

  it("Max kauft nur, was bezahlbar ist", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    state.gold = 15; // reicht für Level 1 (10), nicht für Level 2 (12,5)

    expect(maxAffordableLevels(state, swordsman)).toBe(1);
    expect(buyAdventurerLevels(state, swordsman.id, "max")).toBe(true);
    expect(swordsman.level).toBe(1);
    expect(state.gold).toBeCloseTo(5);
  });

  it("Max rekrutiert nur 1 Level, danach mehrere", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    state.gold = 1e6;

    expect(plannedLevels(state, swordsman, "max")).toBe(1);

    swordsman.level = 1;
    expect(plannedLevels(state, swordsman, "max")).toBeGreaterThan(1);
  });

  it("Rekrutieren kauft auch bei fester Menge nur 1 Level", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    state.gold = 1e6;

    expect(plannedLevels(state, swordsman, 25)).toBe(1);

    swordsman.level = 1;
    expect(plannedLevels(state, swordsman, 25)).toBe(25);
  });

  it("Max gibt bei zu wenig Gold mindestens 1 zurück (Anzeige)", () => {
    const state = createInitialState();
    const swordsman = state.adventurers[0]!;
    expect(plannedLevels(state, swordsman, "max")).toBe(1);
  });
});

describe("Klick-Krit", () => {
  it("kritt mit 5 % Chance für den 1,75-fachen Schaden", () => {
    const state = createInitialState();

    const normal = rollClickDamage(state, () => 0.99);
    expect(normal.crit).toBe(false);
    expect(normal.amount).toBeCloseTo(clickDamage(state));

    const crit = rollClickDamage(state, () => 0.01);
    expect(crit.crit).toBe(true);
    expect(crit.amount).toBeCloseTo(clickDamage(state) * CLICK_CRIT_MULTIPLIER);
  });
});
