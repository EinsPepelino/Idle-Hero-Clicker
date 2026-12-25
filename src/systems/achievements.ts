import type { GameState } from "../core/state";
import {
  ACHIEVEMENTS,
  isAchievementUnlocked,
  type AchievementDefinition,
} from "../data/achievements";

/** Prüft alle Errungenschaften und gibt die neu freigeschalteten zurück. */
export function checkAchievements(state: GameState): AchievementDefinition[] {
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (state.unlockedAchievements.includes(achievement.id)) continue;
    if (!isAchievementUnlocked(state, achievement)) continue;

    state.unlockedAchievements.push(achievement.id);
    newlyUnlocked.push(achievement);
  }

  return newlyUnlocked;
}
