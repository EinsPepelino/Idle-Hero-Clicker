import type { GameState } from "../core/state";
import { RECIPES, type Recipe } from "../data/crafting";
import { grantArtifact } from "./artifacts";

export function canCraft(state: GameState, recipe: Recipe): boolean {
  // Einzigartige Ergebnisse nur einmal herstellbar
  if (state.artifacts.some((a) => a.id === recipe.resultArtifactId)) return false;
  if (state.grimoire < recipe.grimoireCost) return false;
  if (state.dreamDust < (recipe.dreamDustCost ?? 0)) return false;
  if (state.maxZone < (recipe.minZone ?? 0)) return false;

  return Object.entries(recipe.materials).every(
    ([material, amount]) => (state.materials[material] ?? 0) >= amount,
  );
}

export function craft(state: GameState, recipeId: string): boolean {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe || !canCraft(state, recipe)) return false;

  for (const [material, amount] of Object.entries(recipe.materials)) {
    state.materials[material] = (state.materials[material] ?? 0) - amount;
  }
  state.grimoire -= recipe.grimoireCost;
  state.dreamDust -= recipe.dreamDustCost ?? 0;

  grantArtifact(state, recipe.resultArtifactId);
  return true;
}
