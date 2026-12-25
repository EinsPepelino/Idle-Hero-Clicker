import { describe, expect, it, vi } from "vitest";

import { EXPEDITIONS } from "../src/data/expeditions";
import { createInitialState } from "../src/systems/combat";
import {
  collectExpedition,
  expeditionGoldReward,
  expeditionTimeLeft,
  isExpeditionDone,
  startExpedition,
} from "../src/systems/expeditions";

describe("Expeditionen", () => {
  it("startet nur mit freiem Slot und nicht doppelt", () => {
    const state = createInitialState();
    const first = EXPEDITIONS[0];

    expect(startExpedition(state, first.id, 0)).toBe(true);
    expect(startExpedition(state, EXPEDITIONS[1].id, 0)).toBe(false); // Slot voll
    expect(startExpedition(state, first.id, 0)).toBe(false); // läuft schon
  });

  it("ist erst nach Ablauf abholbar", () => {
    const state = createInitialState();
    const first = EXPEDITIONS[0];
    startExpedition(state, first.id, 1000);

    const active = state.expeditions.active[0];
    const end = 1000 + first.durationSeconds * 1000;

    expect(isExpeditionDone(active, end - 1)).toBe(false);
    expect(expeditionTimeLeft(active, 1000)).toBeCloseTo(first.durationSeconds);

    expect(collectExpedition(state, 0, 2000)).toBe(false);
    expect(collectExpedition(state, 0, end)).toBe(true);
    expect(state.expeditions.active).toHaveLength(0);
  });

  it("schüttet Belohnungen aus", () => {
    const state = createInitialState();
    const first = EXPEDITIONS[0];
    startExpedition(state, first.id, 0);

    collectExpedition(state, 0, first.durationSeconds * 1000);

    // Ohne DPS ist die Goldrate 0 → Prozent-Belohnung ist 0 Gold
    expect(state.gold).toBe(0);
    expect(state.materials["nature-essence"]).toBe(2);
    expect(state.materials["elf-dust"]).toBeUndefined();
  });

  it("Gold-Belohnung skaliert mit der aktuellen Goldrate", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 10;
    const first = EXPEDITIONS[0];
    const expected = expeditionGoldReward(state, first);

    expect(expected).toBeGreaterThan(0);
    startExpedition(state, first.id, 0);
    collectExpedition(state, 0, first.durationSeconds * 1000);

    expect(state.gold).toBeCloseTo(expected, 6);
  });

  it("Eldoriah braucht 25 Ocd DPS und gibt 5 Artefakte + 1 Elfenstaub", () => {
    const state = createInitialState();
    const eldoriah = EXPEDITIONS.find((e) => e.id === "eldoriah")!;

    expect(eldoriah.durationSeconds).toBe(24 * 3600);
    expect(startExpedition(state, eldoriah.id, 0)).toBe(false);

    const mage = state.adventurers.find((a) => a.id === "mage")!;
    mage.valuePerLevel = 3e58;
    mage.level = 1;

    expect(startExpedition(state, eldoriah.id, 0)).toBe(true);
    expect(collectExpedition(state, 0, eldoriah.durationSeconds * 1000)).toBe(true);
    expect(state.materials["elf-dust"]).toBe(1);
    expect(state.stats.artifactsFound).toBeGreaterThanOrEqual(5);
  });

  it("höhere Expeditionen können Sternensplitter abwerfen", () => {
    const state = createInitialState();
    const mage = state.adventurers.find((a) => a.id === "mage")!;
    mage.valuePerLevel = 1e34;
    mage.level = 1; // DPS-Voraussetzung der höheren Expeditionen erfüllen
    const high = EXPEDITIONS.find((e) => e.bonusMaterial)!;
    expect(startExpedition(state, high.id, 0)).toBe(true);

    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.1);
    try {
      collectExpedition(state, 0, high.durationSeconds * 1000);
    } finally {
      randomSpy.mockRestore();
    }

    expect(state.materials[high.bonusMaterial!.materialId]).toBe(1);
  });
});
