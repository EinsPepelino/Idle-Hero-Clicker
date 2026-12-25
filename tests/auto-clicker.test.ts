import { describe, expect, it } from "vitest";

import { autoClickerCps } from "../src/core/multipliers";
import { CLICK_CRIT_MULTIPLIER } from "../src/data/combat";
import { clickDamage } from "../src/systems/adventurers";
import { runAutoClicker } from "../src/systems/auto-clicker";
import { createInitialState } from "../src/systems/combat";
import { buyUpgrade } from "../src/systems/upgrades";

describe("Auto-Clicker", () => {
  it("summiert CPS aus Gold-Upgrades und Mana-Tree", () => {
    const state = createInitialState();
    expect(autoClickerCps(state)).toBe(0);

    state.gold = 1e9;
    state.zone = 5;
    expect(buyUpgrade(state, "auto-clicker-1")).toBe(true);
    expect(autoClickerCps(state)).toBe(1);

    state.trees.l1 = ["l1-auto-click"];
    expect(autoClickerCps(state)).toBe(2);
  });

  it("erreicht mit allen Upgrades 5 CPS", () => {
    const state = createInitialState();
    state.gold = 1e12;
    state.zone = 10;
    state.adventurers.find((a) => a.id === "knight")!.level = 10;

    buyUpgrade(state, "auto-clicker-1");
    buyUpgrade(state, "auto-clicker-2");
    state.trees.l1 = ["l1-auto-click", "l1-double-click", "l1-triple-click"];

    expect(autoClickerCps(state)).toBe(5);
  });

  it("fügt automatisch Klick-Schaden zu", () => {
    const state = createInitialState();
    state.upgrades.find((u) => u.id === "auto-clicker-1")!.purchased = true;

    const hpBefore = state.monster.hp;
    runAutoClicker(state, 1); // 1 Sekunde → 1 Klick

    expect(state.monster.hp).toBeLessThan(hpBefore);
  });

  it("sammelt Restzeit für Teilschritte", () => {
    const state = createInitialState();
    state.upgrades.find((u) => u.id === "auto-clicker-1")!.purchased = true;

    runAutoClicker(state, 0.4);
    expect(state.clickAccumulator).toBeCloseTo(0.4);

    runAutoClicker(state, 0.7);
    expect(state.clickAccumulator).toBeCloseTo(0.1);
  });

  it("Auto-Klicks können kritten", () => {
    const state = createInitialState();
    state.upgrades.find((u) => u.id === "auto-clicker-1")!.purchased = true;
    state.adventurers.find((a) => a.id === "swordsman")!.level = 10; // Klick-Schaden 11
    state.monster.hp = 1e6;
    state.monster.maxHp = 1e6;

    runAutoClicker(state, 1, () => 0); // rng 0 → Krit

    expect(1e6 - state.monster.hp).toBeCloseTo(
      clickDamage(state) * CLICK_CRIT_MULTIPLIER,
    );
  });
});
