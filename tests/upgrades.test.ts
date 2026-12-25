import { describe, expect, it } from "vitest";

import type { GameState } from "../src/core/state";
import { clickDamage, earlyGameDpsMultiplier, totalDps } from "../src/systems/adventurers";
import { createInitialState, damageMonster, goldReward } from "../src/systems/combat";
import { globalMultiplier } from "../src/core/multipliers";
import {
  buyUpgrade,
  isUpgradeUnlocked,
} from "../src/systems/upgrades";

function getUpgrade(state: GameState, id: string) {
  const upgrade = state.upgrades.find((u) => u.id === id);
  if (!upgrade) throw new Error(`Upgrade fehlt: ${id}`);
  return upgrade;
}

describe("isUpgradeUnlocked", () => {
  it("Upgrades ohne Bedingung sind sofort frei", () => {
    const state = createInitialState();
    expect(isUpgradeUnlocked(state, getUpgrade(state, "sharp-blades"))).toBe(true);
  });

  it("Zonen-Upgrades brauchen die Zone", () => {
    const state = createInitialState();
    const upgrade = getUpgrade(state, "dragon-blood");

    expect(isUpgradeUnlocked(state, upgrade)).toBe(false);
    state.zone = 5;
    expect(isUpgradeUnlocked(state, upgrade)).toBe(true);
  });

  it("Abenteurer-Upgrades brauchen das Abenteurer-Level", () => {
    const state = createInitialState();
    const upgrade = getUpgrade(state, "bowcraft");

    expect(isUpgradeUnlocked(state, upgrade)).toBe(false);
    state.adventurers.find((a) => a.id === "archer")!.level = 10;
    expect(isUpgradeUnlocked(state, upgrade)).toBe(true);
  });
});

describe("buyUpgrade", () => {
  it("kauft nur mit genug Gold und nur einmal", () => {
    const state = createInitialState();

    expect(buyUpgrade(state, "sharp-blades")).toBe(false);

    state.gold = 100;
    expect(buyUpgrade(state, "sharp-blades")).toBe(true);
    expect(state.gold).toBe(50);
    expect(getUpgrade(state, "sharp-blades").purchased).toBe(true);

    expect(buyUpgrade(state, "sharp-blades")).toBe(false);
  });

  it("kauft nichts, wenn die Bedingung fehlt", () => {
    const state = createInitialState();
    state.gold = 1e9;

    expect(buyUpgrade(state, "bowcraft")).toBe(false);
  });
});

describe("Multiplikatoren", () => {
  it("wirken auf DPS und Klick-Schaden", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 2; // 3 DPS
    state.adventurers.find((a) => a.id === "swordsman")!.level = 3; // +3 Klick

    expect(totalDps(state)).toBeCloseTo(3 * earlyGameDpsMultiplier(state));
    expect(clickDamage(state)).toBeCloseTo(4);

    state.gold = 1e9;
    buyUpgrade(state, "fireball-training"); // DPS ×1.25
    buyUpgrade(state, "sharp-blades"); // Klick ×1.25

    expect(totalDps(state)).toBeCloseTo(3 * 1.25 * earlyGameDpsMultiplier(state));
    expect(clickDamage(state)).toBeCloseTo(4 * 1.25);
    expect(globalMultiplier(state, "dps")).toBeCloseTo(1.25);
    expect(globalMultiplier(state, "gold")).toBe(1);
  });

  it("Gold-Upgrades erhöhen die Kill-Belohnung", () => {
    const state = createInitialState();
    state.gold = 1000;
    buyUpgrade(state, "lucky-coin"); // ×1.25 Gold
    const goldAfterBuy = state.gold;

    const expectedReward = goldReward(state.monster.maxHp) * 1.25;
    damageMonster(state, state.monster.maxHp);

    expect(state.gold).toBeCloseTo(goldAfterBuy + expectedReward);
  });
});
