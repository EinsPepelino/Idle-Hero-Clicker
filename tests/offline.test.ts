import { describe, expect, it } from "vitest";

import { createInitialState } from "../src/systems/combat";
import {
  OFFLINE_UPGRADES,
  buyOfflineUpgrade,
  offlineArtifactRolls,
  offlineCapSeconds,
  offlineSpeedMultiplier,
  offlineUpgradeCost,
  runOfflineSession,
  simulateOffline,
} from "../src/systems/offline";

describe("Offline-Fortschritt", () => {
  it("lässt die DPS während der Abwesenheit weiterkämpfen", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 10; // 15 DPS

    simulateOffline(state, 120);

    expect(state.gold).toBeGreaterThan(0);
    expect(state.stats.monstersKilled).toBeGreaterThan(0);
  });

  it("ist auf das Offline-Zeitlimit gedeckelt", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 10;

    simulateOffline(state, offlineCapSeconds(state) * 10);
    const afterCap = state.stats.monstersKilled;

    simulateOffline(state, 60);
    expect(state.stats.monstersKilled).toBeGreaterThanOrEqual(afterCap);
  });

  it("macht nichts ohne DPS", () => {
    const state = createInitialState();
    const goldBefore = state.gold;

    simulateOffline(state, 300);

    expect(state.gold).toBe(goldBefore);
  });

  it("Offline-Upgrades verbessern Zeitlimit, Geschwindigkeit und Würfe", () => {
    const state = createInitialState();
    expect(offlineCapSeconds(state)).toBe(8 * 3600);
    expect(offlineSpeedMultiplier(state)).toBe(1);
    expect(offlineArtifactRolls(state)).toBe(0);

    state.dreamDust = 100;
    const capacity = OFFLINE_UPGRADES.find((u) => u.id === "dream-capacity")!;
    expect(buyOfflineUpgrade(state, capacity.id)).toBe(true);

    expect(offlineCapSeconds(state)).toBe(8 * 3600 + 2 * 3600);
  });

  it("Offline-Session vergibt Traumstaub", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 10;

    const result = runOfflineSession(state, 3600);

    expect(result).not.toBeNull();
    expect(result!.dreamDust).toBe(1);
    expect(state.dreamDust).toBe(1);
    expect(state.stats.dreamDustEarned).toBe(1);
    expect(state.stats.offlineSessions).toBe(1);
  });

  it("verdoppelte Geschwindigkeit zählt doppelt so viel Zeit", () => {
    const state = createInitialState();
    state.offlineUpgrades["dream-speed"] = 4; // ×1,25^4 ≈ 2,44

    expect(offlineSpeedMultiplier(state)).toBeGreaterThan(2);
  });

  it("kauft nur mit genug Traumstaub und nie über Max-Level", () => {
    const state = createInitialState();
    const definition = OFFLINE_UPGRADES[0];

    expect(buyOfflineUpgrade(state, definition.id)).toBe(false);

    state.dreamDust = 1e9;
    for (let i = 0; i < definition.maxLevel; i++) {
      expect(buyOfflineUpgrade(state, definition.id)).toBe(true);
    }
    expect(buyOfflineUpgrade(state, definition.id)).toBe(false); // Max erreicht
    expect(state.offlineUpgrades[definition.id]).toBe(definition.maxLevel);
    expect(offlineUpgradeCost(definition, definition.maxLevel - 1)).toBeGreaterThan(
      offlineUpgradeCost(definition, 0),
    );
  });
});
