import { describe, expect, it } from "vitest";

import { AREAS } from "../src/data/combat";
import { RAID_BOSSES } from "../src/data/raid-bosses";
import { areaForZone, pickBoss, pickMonster } from "../src/systems/combat";

describe("Gebiete", () => {
  it("ordnet Zonen den Gebieten zu (mit Fallback für hohe Zonen)", () => {
    expect(areaForZone(1).name).toBe("Wald");
    expect(areaForZone(25).name).toBe("Wald");
    expect(areaForZone(26).name).not.toBe("Wald");
    expect(areaForZone(100000).name).toBe(AREAS[AREAS.length - 1].name);
  });

  it("jedes Gebiet hat Monster mit positiven Gewichten", () => {
    for (const area of AREAS) {
      expect(area.monsters.length).toBeGreaterThan(0);
      expect(area.monsters.every((m) => m.weight > 0)).toBe(true);
    }
  });

  it("zieht gewichtet aus dem Pool", () => {
    const forest = areaForZone(1);

    // rng 0 → erstes Monster
    expect(pickMonster(1, () => 0).name).toBe(forest.monsters[0].name);

    // rng nahe 1 → letztes Monster mit Gewicht
    const last = pickMonster(1, () => 0.999999);
    expect(forest.monsters.some((m) => m.name === last.name)).toBe(true);
  });

  it("jedes Gebiet hat einzigartige Bosse mit eigenen Namen", () => {
    for (const area of AREAS) {
      expect(area.bosses.length).toBeGreaterThan(0);
      expect(area.bosses.every((b) => b.weight > 0)).toBe(true);
      // Bosse sind nicht dieselben Namen wie reguläre Monster
      expect(
        area.bosses.every((b) => !area.monsters.some((m) => m.name === b.name)),
      ).toBe(true);
    }
  });

  it("zieht Bosse aus dem Boss-Pool des Gebiets", () => {
    const forest = areaForZone(1);
    expect(pickBoss(1, () => 0).name).toBe(forest.bosses[0].name);
    expect(
      forest.bosses.some((b) => b.name === pickBoss(1, () => 0.999999).name),
    ).toBe(true);
  });

  it("Raid-Bosse sind einzigartig und haben feste HP", () => {
    const all = Object.values(RAID_BOSSES).flat();

    expect(all.length).toBeGreaterThan(0);
    expect(new Set(all.map((b) => b.id)).size).toBe(all.length);
    expect(new Set(all.map((b) => b.name)).size).toBe(all.length);
    expect(all.every((b) => b.hp > 0)).toBe(true);
  });
});
