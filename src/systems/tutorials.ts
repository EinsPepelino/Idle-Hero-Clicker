import type { GameState } from "../core/state";
import { TUTORIALS, type TutorialDefinition } from "../data/tutorials";
import { canPrestige } from "./prestige";

export function isTutorialTriggered(
  state: GameState,
  tutorial: TutorialDefinition,
): boolean {
  switch (tutorial.trigger.type) {
    case "start":
      return true;
    case "boss":
      return state.boss !== null;
    case "artifact":
      return state.artifacts.length > 0;
    case "prestige":
      return canPrestige(state);
    case "expedition":
      return state.expeditions.active.length > 0;
  }
}

/** Alle noch nicht gesehenen Tutorials, deren Auslöser aktiv ist. */
export function pendingTutorials(state: GameState): TutorialDefinition[] {
  return TUTORIALS.filter(
    (tutorial) =>
      !state.seenTutorials.includes(tutorial.id) &&
      isTutorialTriggered(state, tutorial),
  );
}
