import { describe, expect, it } from "vitest";

import { RECIPES } from "../src/data/crafting";
import { createInitialState } from "../src/systems/combat";
import { canCraft, craft } from "../src/systems/crafting";

describe("Crafting", () => {
  it("braucht Materialien und Grimoire", () => {
    const state = createInitialState();
    const recipe = RECIPES[0];

    expect(canCraft(state, recipe)).toBe(false);

    for (const [material, amount] of Object.entries(recipe.materials)) {
      state.materials[material] = amount;
    }
    state.grimoire = recipe.grimoireCost;
    state.dreamDust = recipe.dreamDustCost ?? 0;
    state.maxZone = Math.max(state.maxZone, recipe.minZone ?? 0);

    expect(canCraft(state, recipe)).toBe(true);
    expect(craft(state, recipe.id)).toBe(true);
    expect(state.artifacts.some((a) => a.id === recipe.resultArtifactId)).toBe(true);
    expect(state.grimoire).toBe(0);
    expect(state.dreamDust).toBe(0);
  });

  it("Stab der Elfin braucht zusätzlich Traumstaub", () => {
    const state = createInitialState();
    const recipe = RECIPES.find((r) => r.id === "elfin-staff")!;

    for (const [material, amount] of Object.entries(recipe.materials)) {
      state.materials[material] = amount;
    }
    state.grimoire = recipe.grimoireCost;

    expect(recipe.dreamDustCost).toBeGreaterThan(0);
    expect(recipe.minZone).toBeUndefined(); // kein Zonen-Gate mehr – Zutaten kommen aus Zone 300–450
    expect(canCraft(state, recipe)).toBe(false); // 0 Traumstaub

    state.dreamDust = recipe.dreamDustCost!;
    expect(canCraft(state, recipe)).toBe(true);
    expect(craft(state, recipe.id)).toBe(true);
    expect(state.dreamDust).toBe(0);
  });

  it("kann das Ergebnis nur einmal herstellen", () => {
    const state = createInitialState();
    const recipe = RECIPES[0];

    for (const [material, amount] of Object.entries(recipe.materials)) {
      state.materials[material] = amount * 2;
    }
    state.grimoire = recipe.grimoireCost * 2;
    state.dreamDust = (recipe.dreamDustCost ?? 0) * 2;
    state.maxZone = Math.max(state.maxZone, recipe.minZone ?? 0);

    expect(craft(state, recipe.id)).toBe(true);
    expect(canCraft(state, recipe)).toBe(false);
  });
});
