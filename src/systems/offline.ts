import type { GameState } from "../core/state";
import { totalDps } from "./adventurers";
import { rollArtifact } from "./artifacts";
import { runAutoClicker } from "./auto-clicker";
import { damageTarget, tickCombat } from "./combat";
import { tickHeroes } from "./heroes";

/** Grundwert: maximal angerechnete Offline-Zeit (8 h). */
export const OFFLINE_BASE_CAP_SECONDS = 8 * 3600;

/** Ab dieser Abwesenheit wird Offline-Fortschritt angerechnet. */
export const OFFLINE_MIN_SECONDS = 60;

/** Simulationsschritt für Offline-Zeit (grob = schnell). */
const OFFLINE_STEP_SECONDS = 5;

/** Traumstaub pro Stunde effektiver Offline-Zeit. */
const DREAM_DUST_PER_HOUR = 1;

export interface OfflineUpgradeDefinition {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number;
}

export const OFFLINE_UPGRADES: OfflineUpgradeDefinition[] = [
  {
    id: "dream-capacity",
    name: "Tiefschlaf",
    description: "+2 h Offline-Zeitlimit pro Level",
    baseCost: 2,
    costGrowth: 1.8,
    maxLevel: 6,
  },
  {
    id: "dream-speed",
    name: "Zeitdehnung",
    description: "+25 % Offline-Geschwindigkeit pro Level (2 h AFK = mehr Fortschritt)",
    baseCost: 3,
    costGrowth: 1.9,
    maxLevel: 8,
  },
  {
    id: "dream-harvest",
    name: "Traumgeschenk",
    description: "+1 Artefakt-Wurf bei der Rückkehr pro Level",
    baseCost: 4,
    costGrowth: 2,
    maxLevel: 5,
  },
];

export function offlineUpgradeLevel(state: GameState, upgradeId: string): number {
  return state.offlineUpgrades[upgradeId] ?? 0;
}

export function offlineUpgradeCost(
  definition: OfflineUpgradeDefinition,
  level: number,
): number {
  return Math.ceil(definition.baseCost * Math.pow(definition.costGrowth, level));
}

export function buyOfflineUpgrade(state: GameState, upgradeId: string): boolean {
  const definition = OFFLINE_UPGRADES.find((u) => u.id === upgradeId);
  if (!definition) return false;

  const level = offlineUpgradeLevel(state, upgradeId);
  if (level >= definition.maxLevel) return false;

  const cost = offlineUpgradeCost(definition, level);
  if (state.dreamDust < cost) return false;

  state.dreamDust -= cost;
  state.offlineUpgrades[upgradeId] = level + 1;
  return true;
}

/** Maximal angerechnete Offline-Zeit in Sekunden (inkl. Upgrades). */
export function offlineCapSeconds(state: GameState): number {
  return (
    OFFLINE_BASE_CAP_SECONDS + 2 * 3600 * offlineUpgradeLevel(state, "dream-capacity")
  );
}

/** Offline-Geschwindigkeit (z. B. ×1,25: 2 h AFK = 2,5 h Fortschritt). */
export function offlineSpeedMultiplier(state: GameState): number {
  return Math.pow(1.25, offlineUpgradeLevel(state, "dream-speed"));
}

/** Zusätzliche Artefakt-Würfe bei der Rückkehr. */
export function offlineArtifactRolls(state: GameState): number {
  return offlineUpgradeLevel(state, "dream-harvest");
}

/** Reine Simulation der Abwesenheitszeit (Kampf, Helden, Auto-Clicker, DPS). */
export function simulateOffline(state: GameState, seconds: number): void {
  const capped = Math.min(offlineCapSeconds(state), Math.max(0, seconds));
  const effective = capped * offlineSpeedMultiplier(state);

  for (let t = 0; t < effective; t += OFFLINE_STEP_SECONDS) {
    tickCombat(state, OFFLINE_STEP_SECONDS);
    tickHeroes(state, OFFLINE_STEP_SECONDS);
    runAutoClicker(state, OFFLINE_STEP_SECONDS);
    damageTarget(state, totalDps(state) * OFFLINE_STEP_SECONDS);
  }
}

export interface OfflineResult {
  effectiveSeconds: number;
  dreamDust: number;
  artifactRolls: number;
}

/** Offline-Session: simulieren, Traumstaub und Extra-Würfe vergeben. */
export function runOfflineSession(
  state: GameState,
  seconds: number,
): OfflineResult | null {
  if (seconds < OFFLINE_MIN_SECONDS) return null;

  simulateOffline(state, seconds);

  const effectiveSeconds =
    Math.min(offlineCapSeconds(state), seconds) * offlineSpeedMultiplier(state);
  const dreamDust = Math.floor((effectiveSeconds / 3600) * DREAM_DUST_PER_HOUR);
  const artifactRolls = offlineArtifactRolls(state);

  state.dreamDust += dreamDust;
  state.stats.dreamDustEarned = (state.stats.dreamDustEarned ?? 0) + dreamDust;
  state.stats.offlineSessions = (state.stats.offlineSessions ?? 0) + 1;
  for (let i = 0; i < artifactRolls; i++) rollArtifact(state);

  return { effectiveSeconds, dreamDust, artifactRolls };
}
