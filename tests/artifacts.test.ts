import { describe, expect, it } from "vitest";

import { artifactMultiplier, autoClickerCps } from "../src/core/multipliers";
import type { MultiplierStat } from "../src/core/state";
import { ARTIFACTS, HARD_PITY } from "../src/data/artifacts";
import {
  canFuse,
  equipArtifact,
  fuseArtifact,
  pullArtifacts,
  rarityChances,
  rollArtifact,
  softPityChance,
  unequipArtifact,
} from "../src/systems/artifacts";
import { createInitialState } from "../src/systems/combat";

function sequence(values: number[]): () => number {
  let index = 0;
  return () => values[index++] ?? 0;
}

describe("Raritäten-Chancen", () => {
  it("nutzt zu Beginn die Basis-Gewichte", () => {
    const state = createInitialState();
    const chances = rarityChances(state);

    expect(chances.legendary).toBeCloseTo(2);
    expect(chances.mythic).toBeCloseTo(0.5);
    expect(chances.mysterious).toBeCloseTo(0.04); // 1 in 2500
    expect(chances.common).toBeCloseTo(62, 1);

    const sum = Object.values(chances).reduce((s, c) => s + c, 0);
    expect(sum).toBeCloseTo(100);
  });

  it("erhöht die Chance über Soft-Pity", () => {
    expect(softPityChance("legendary", 0)).toBeCloseTo(2);
    expect(softPityChance("legendary", 55)).toBeCloseTo(6);
    expect(softPityChance("legendary", 60)).toBeCloseTo(10);
    expect(softPityChance("legendary", 74)).toBeCloseTo(10);

    expect(softPityChance("mythic", 220)).toBeCloseTo(2.75);
    expect(softPityChance("mythic", 245)).toBeCloseTo(7.5);
    expect(softPityChance("mythic", 400)).toBeCloseTo(10);
  });
});

describe("rollArtifact", () => {
  it("legt Drops ins Inventar, rüstet bei freiem Slot aus und zählt Pity", () => {
    const state = createInitialState();
    const drops = rollArtifact(state, () => 0);

    expect(drops).toHaveLength(1);
    expect(state.artifacts).toHaveLength(1);
    expect(state.artifacts[0].equipped).toBe(true);
    expect(state.pity.legendary).toBe(1);
    expect(state.pity.mythic).toBe(1);
  });

  it("gibt bei Hard-Pity ein Extra-Item und setzt den Zähler zurück", () => {
    const state = createInitialState();
    state.pity.legendary = HARD_PITY.legendary - 1;

    const drops = rollArtifact(state, () => 0); // natürlich: gewöhnlich

    expect(drops).toHaveLength(2);
    expect(drops[1].rarity).toBe("legendary");
    expect(state.pity.legendary).toBe(0);
  });

  it("setzt den Pity bei natürlichem Legendär-Drop zurück", () => {
    const state = createInitialState();
    state.pity.legendary = 30;

    // 98 % liegt im Legendär-Bereich; danach folgt die Item-Auswahl
    rollArtifact(state, sequence([0.98, 0]));

    expect(state.pity.legendary).toBe(0);
  });

  it("stapelt Kopien desselben Items", () => {
    const state = createInitialState();
    rollArtifact(state, () => 0);
    rollArtifact(state, () => 0);

    expect(state.artifacts).toHaveLength(1);
    expect(state.artifacts[0].copies).toBe(2);
  });

  it("zieht geheimnisvolle Artefakte, aber nie den Stab der Elfin", () => {
    const ids = new Set<string>();

    for (let i = 0; i < 40; i++) {
      const state = createInitialState();
      // Rarität: knapp unter 100 % → geheimnisvoll; danach die Item-Auswahl
      const drops = rollArtifact(state, sequence([0.999999, i / 40]));
      expect(drops[0].rarity).toBe("mysterious");
      ids.add(drops[0].id);
    }

    expect(ids.size).toBe(4); // alle vier ziehbaren
    expect(ids.has("elfin-staff")).toBe(false);
  });
});

describe("Ausrüstung", () => {
  it("rüsst nur so viele Artefakte aus, wie Slots vorhanden sind", () => {
    const state = createInitialState();
    rollArtifact(state, sequence([0, 0.25]));
    rollArtifact(state, sequence([0, 0.45]));
    rollArtifact(state, sequence([0, 0.65]));

    expect(state.artifacts).toHaveLength(3);
    expect(state.artifacts.filter((a) => a.equipped)).toHaveLength(2);

    const third = state.artifacts[2];
    expect(equipArtifact(state, third.id)).toBe(false);

    const first = state.artifacts[0];
    expect(unequipArtifact(state, first.id)).toBe(true);
    expect(equipArtifact(state, third.id)).toBe(true);
  });

  it("Kopien allein erhöhen den Multiplikator nicht", () => {
    const state = createInitialState();
    rollArtifact(state, () => 0);

    const instance = state.artifacts[0];
    const definition = ARTIFACTS.find((a) => a.id === instance.id)!;
    const before = artifactMultiplier(state, definition.effects[0].stat as MultiplierStat);

    rollArtifact(state, () => 0); // zweite Kopie

    expect(instance.copies).toBe(2);
    expect(artifactMultiplier(state, definition.effects[0].stat as MultiplierStat)).toBeCloseTo(before);
  });
});

describe("Fusion", () => {
  it("verschmilzt 3 Kopien gegen Gold zu einem Fusionsrang", () => {
    const state = createInitialState();
    for (let i = 0; i < 4; i++) rollArtifact(state, () => 0);

    const instance = state.artifacts[0];
    expect(instance.copies).toBe(4);
    expect(canFuse(state, instance.id)).toBe(false); // kein Gold

    state.gold = 10000;
    expect(canFuse(state, instance.id)).toBe(true);
    expect(fuseArtifact(state, instance.id)).toBe(true);

    expect(instance.copies).toBe(1);
    expect(instance.fusions).toBe(1);
    expect(state.gold).toBeLessThan(10000);
  });

  it("Fusionsrang verstärkt den Effekt", () => {
    const state = createInitialState();
    for (let i = 0; i < 4; i++) rollArtifact(state, () => 0);

    const instance = state.artifacts[0];
    const definition = ARTIFACTS.find((a) => a.id === instance.id)!;

    state.gold = 10000;
    const before = artifactMultiplier(state, definition.effects[0].stat as MultiplierStat);
    expect(fuseArtifact(state, instance.id)).toBe(true);

    expect(artifactMultiplier(state, definition.effects[0].stat as MultiplierStat)).toBeGreaterThan(before);
  });

  it("lässt mindestens eine Kopie übrig", () => {
    const state = createInitialState();
    for (let i = 0; i < 3; i++) rollArtifact(state, () => 0);

    state.gold = 10000;
    expect(canFuse(state, state.artifacts[0].id)).toBe(false);
  });
});

describe("Ziehen", () => {
  it("zieht nur mit genug Splittern", () => {
    const state = createInitialState();
    expect(pullArtifacts(state, 1, () => 0)).toBeNull();

    state.shards = 10;
    const drops = pullArtifacts(state, 10, () => 0);

    expect(drops).toHaveLength(10);
    expect(state.shards).toBe(0);
  });
});

describe("Mehrfach-Effekte", () => {
  it("Mythisch bufft mindestens 2, Geheimnisvoll genau 3 Sachen", () => {
    for (const definition of ARTIFACTS) {
      if (definition.rarity === "mythic") {
        expect(definition.effects.length).toBeGreaterThanOrEqual(2);
      }
      if (definition.rarity === "mysterious" && !definition.craftOnly) {
        expect(definition.effects.length).toBe(3);
      }
    }
  });

  it("Stab der Elfin bufft alles und stärker als ziehbare Geheimnisvolle", () => {
    const staff = ARTIFACTS.find((a) => a.id === "elfin-staff")!;
    expect(staff.effects.map((e) => e.stat).sort()).toEqual([
      "click",
      "cps",
      "dps",
      "gold",
      "mana",
    ]);

    const pullableMax = Math.max(
      ...ARTIFACTS.filter((a) => a.rarity === "mysterious" && !a.craftOnly)
        .flatMap((a) =>
          a.effects.filter((e) => e.stat !== "cps").map((e) => e.value),
        ),
    );
    for (const effect of staff.effects.filter((e) => e.stat !== "cps")) {
      expect(effect.value).toBeGreaterThan(pullableMax);
    }

    const staffCps = staff.effects.find((e) => e.stat === "cps");
    expect(staffCps?.value).toBeGreaterThan(0);
  });

  it("Geheimnisvoll: 2 Werte schwächer, 1 stärker als Mythisch", () => {
    const mythicMax = Math.max(
      ...ARTIFACTS.filter((a) => a.rarity === "mythic").flatMap((a) =>
        a.effects.filter((e) => e.stat !== "cps").map((e) => e.value),
      ),
    );

    const pullableMysterious = ARTIFACTS.filter(
      (a) => a.rarity === "mysterious" && !a.craftOnly,
    );

    for (const definition of pullableMysterious) {
      const values = definition.effects
        .filter((e) => e.stat !== "cps")
        .map((e) => e.value)
        .sort((a, b) => a - b);

      expect(values[0]).toBeLessThan(mythicMax);
      expect(values[1]).toBeLessThan(mythicMax);
      expect(values[2]).toBeGreaterThan(mythicMax);
    }
  });

  it("Sturmhandschuh gibt CPS und Klick-Schaden", () => {
    const definition = ARTIFACTS.find((a) => a.id === "storm-gauntlet")!;
    expect(definition.rarity).toBe("mythic");
    expect(definition.effects.some((e) => e.stat === "cps")).toBe(true);
    expect(definition.effects.some((e) => e.stat === "click")).toBe(true);

    const state = createInitialState();
    state.artifacts.push({
      id: "storm-gauntlet",
      copies: 1,
      fusions: 0,
      equipped: true,
    });
    expect(autoClickerCps(state)).toBe(1);
  });
});
