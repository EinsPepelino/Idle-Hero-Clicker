import type { ActiveExpedition, GameState } from "../core/state";
import { EXPEDITIONS, type ExpeditionDefinition } from "../data/expeditions";
import { artifactCps, autoClickerCps, flatBonus, globalMultiplier } from "../core/multipliers";
import { totalDps, clickDamage } from "./adventurers";
import { rollArtifact } from "./artifacts";
import { goldReward, monsterMaxHp } from "./combat";
import { addGold } from "./economy";

/**
 * Aktuelle Goldrate pro Minute (passiv: DPS + Auto-Klicks gegen die
 * Zonen-Monster, inkl. Gold-Multiplikatoren – wie beim echten Kill).
 */
export function goldPerMinute(state: GameState): number {
  const monsterHp = monsterMaxHp(state.zone);
  if (monsterHp <= 0) return 0;

  const goldPerKill =
    goldReward(monsterHp) * globalMultiplier(state, "gold") + flatBonus(state, "gold");
  const effectiveDps =
    totalDps(state) + clickDamage(state) * (autoClickerCps(state) + artifactCps(state));
  if (effectiveDps <= 0) return 0;

  return (effectiveDps / monsterHp) * goldPerKill * 60;
}

/** Gold-Belohnung einer Expedition zum aktuellen Zeitpunkt. */
export function expeditionGoldReward(
  state: GameState,
  definition: ExpeditionDefinition,
): number {
  const percent = definition.reward.goldPerMinutePercent;
  if (percent == null) return definition.reward.gold ?? 0;
  return goldPerMinute(state) * (percent / 100) * (definition.durationSeconds / 60);
}

/** Voraussetzungen erfüllt? (höchste Zone bzw. DPS) */
export function meetsExpeditionRequirements(
  state: GameState,
  definition: ExpeditionDefinition,
): boolean {
  if (state.maxZone < (definition.minZone ?? 0)) return false;
  if (totalDps(state) < (definition.minDps ?? 0)) return false;
  return true;
}

/** Startet eine Expedition, wenn ein Slot frei ist. */
export function startExpedition(
  state: GameState,
  expeditionId: string,
  now: number = Date.now(),
): boolean {
  const definition = EXPEDITIONS.find((e) => e.id === expeditionId);
  if (!definition) return false;
  if (!meetsExpeditionRequirements(state, definition)) return false;
  if (state.expeditions.active.length >= state.expeditions.slots) return false;
  if (state.expeditions.active.some((e) => e.id === expeditionId)) return false;

  state.expeditions.active.push({
    id: definition.id,
    startedAt: now,
    endsAt: now + definition.durationSeconds * 1000,
  });
  return true;
}

export function isExpeditionDone(
  expedition: ActiveExpedition,
  now: number = Date.now(),
): boolean {
  return now >= expedition.endsAt;
}

/** Verbleibende Sekunden einer Expedition. */
export function expeditionTimeLeft(
  expedition: ActiveExpedition,
  now: number = Date.now(),
): number {
  return Math.max(0, (expedition.endsAt - now) / 1000);
}

/** Holt die Belohnungen einer abgeschlossenen Expedition ab. */
export function collectExpedition(
  state: GameState,
  index: number,
  now: number = Date.now(),
): boolean {
  const active = state.expeditions.active[index];
  if (!active || now < active.endsAt) return false;

  const definition = EXPEDITIONS.find((e) => e.id === active.id);
  if (!definition) return false;

  const goldRewardAmount = expeditionGoldReward(state, definition);
  if (goldRewardAmount > 0) {
    addGold(state, goldRewardAmount);
  }

  for (let i = 0; i < (definition.reward.artifactRolls ?? 0); i++) {
    rollArtifact(state);
  }

  for (const [material, amount] of Object.entries(definition.reward.materials ?? {})) {
    state.materials[material] = (state.materials[material] ?? 0) + amount;
  }

  // Seltener Bonus-Drop (z. B. Sternensplitter in höheren Expeditionen)
  const bonus = definition.bonusMaterial;
  if (bonus && Math.random() < bonus.chance) {
    state.materials[bonus.materialId] =
      (state.materials[bonus.materialId] ?? 0) + 1;
  }

  state.expeditions.active.splice(index, 1);
  state.stats.expeditionsCompleted += 1;
  return true;
}
