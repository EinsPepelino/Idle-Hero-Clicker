import { describe, expect, it } from "vitest";

import { ARTIFACTS } from "../src/data/artifacts";
import { AREAS } from "../src/data/combat";
import { MATERIALS, RECIPES } from "../src/data/crafting";
import { MONSTER_DROPS, REGION_DROPS } from "../src/data/drops";
import { createInitialState, rollDrops } from "../src/systems/combat";

describe("Drops & Crafting", () => {
  it("alle Drop- und Rezept-Materialien existieren", () => {
    const known = new Set(MATERIALS.map((m) => m.id));

    for (const drops of Object.values(REGION_DROPS)) {
      for (const drop of drops) {
        expect(known.has(drop.materialId), drop.materialId).toBe(true);
      }
    }
    for (const drops of Object.values(MONSTER_DROPS)) {
      for (const drop of drops) {
        expect(known.has(drop.materialId), drop.materialId).toBe(true);
      }
    }
    for (const recipe of RECIPES) {
      for (const id of Object.keys(recipe.materials)) {
        expect(known.has(id), id).toBe(true);
      }
    }
  });

  it("Monster-Drops verweisen auf existierende Monster", () => {
    const names = new Set(
      AREAS.flatMap((area) => [...area.monsters, ...area.bosses]).map((m) => m.name),
    );
    // Seltener Elitegegner – spawnt per Sonderregel im Drachenkamm
    names.add("Phönix");

    for (const name of Object.keys(MONSTER_DROPS)) {
      expect(names.has(name), name).toBe(true);
    }
  });

  it("Rezepte zielen auf existierende Artefakte", () => {
    const artifactIds = new Set(ARTIFACTS.map((a) => a.id));

    for (const recipe of RECIPES) {
      expect(artifactIds.has(recipe.resultArtifactId), recipe.id).toBe(true);
    }
  });

  it("vergibt Regions- und Monster-Drops bei erfolgreichem Wurf", () => {
    const state = createInitialState(); // Zone 1 → Wald
    const monsterName = state.monster.name;

    const dropped = rollDrops(state, monsterName, () => 0);

    expect(state.materials["nature-essence"]).toBe(1);
    expect(dropped).toContain("nature-essence");
    // Elfenstaub fällt bei rng=0 immer (Chance 1 zu 1.000.000)
    expect(state.materials["elf-dust"]).toBe(1);

    for (const drop of MONSTER_DROPS[monsterName] ?? []) {
      expect(state.materials[drop.materialId]).toBe(1);
    }
  });

  it("vergibt nichts bei zu hohem Wurf", () => {
    const state = createInitialState();
    rollDrops(state, state.monster.name, () => 0.99);

    expect(Object.keys(state.materials)).toHaveLength(0);
  });

  it("Phönix lässt 2–5 Phönixasche fallen", () => {
    const state = createInitialState();
    rollDrops(state, "Phönix", () => 0);
    expect(state.materials["phoenix-ash"]).toBe(2);

    const state2 = createInitialState();
    rollDrops(state2, "Phönix", () => 0.999);
    expect(state2.materials["phoenix-ash"]).toBe(5);
  });
});
