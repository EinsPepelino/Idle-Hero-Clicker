import type { Adventurer, GameState } from "../core/state";
import {
  ADVENTURER_COST_GROWTH,
  ADVENTURER_MILESTONE_INTERVAL,
  ADVENTURER_MILESTONE_MULTIPLIER,
} from "../data/adventurers";
import { CLICK_CRIT_CHANCE, CLICK_CRIT_MULTIPLIER } from "../data/combat";
import { flatBonus, globalMultiplier } from "../core/multipliers";

export function adventurerCost(adventurer: Adventurer): number {
  return adventurer.costBase * Math.pow(ADVENTURER_COST_GROWTH, adventurer.level);
}

/** Multiplikator aus Level-Meilensteinen (alle X Level ×Y). */
export function adventurerMilestoneMultiplier(adventurer: Adventurer): number {
  return Math.pow(
    ADVENTURER_MILESTONE_MULTIPLIER,
    Math.floor(adventurer.level / ADVENTURER_MILESTONE_INTERVAL),
  );
}

/** Beitrag eines Abenteurers: DPS oder Klick-Schaden (Wert pro Level je Abenteurer). */
export function adventurerValue(adventurer: Adventurer): number {
  return (
    adventurer.level *
    adventurer.valuePerLevel *
    adventurerMilestoneMultiplier(adventurer)
  );
}

/** Bis zu dieser Zone greift der Early-Game-DPS-Boost. */
export const EARLY_DPS_ZONE_END = 150;
/** Maximaler Boost-Faktor in Zone 1 (fadet bis Zone 150 linear auf ×1 aus). */
export const EARLY_DPS_MAX_MULTIPLIER = 5;

/** Early-Game-Boost:×~5 in Zone 1, linear abfallend auf ×1 ab Zone 150. */
export function earlyGameDpsMultiplier(state: GameState): number {
  const zone = Math.max(1, state.maxZone);
  if (zone >= EARLY_DPS_ZONE_END) return 1;
  const progress = (EARLY_DPS_ZONE_END - zone) / EARLY_DPS_ZONE_END;
  return 1 + progress * (EARLY_DPS_MAX_MULTIPLIER - 1);
}

export function totalDps(state: GameState): number {
  const base = state.adventurers
    .filter((a) => a.kind === "dps")
    .reduce((sum, a) => sum + adventurerValue(a), 0);
  return base * globalMultiplier(state, "dps") * earlyGameDpsMultiplier(state) + flatBonus(state, "dps");
}

export function clickDamage(state: GameState): number {
  const clickBonus = state.adventurers
    .filter((a) => a.kind === "click")
    .reduce((sum, a) => sum + adventurerValue(a), 0);
  return (
    (1 + clickBonus) * globalMultiplier(state, "click") +
    flatBonus(state, "click")
  );
}

export interface ClickResult {
  amount: number;
  crit: boolean;
}

/** Klick-Schaden auswürfeln (inkl. Krit-Chance). */
export function rollClickDamage(
  state: GameState,
  rng: () => number = Math.random,
): ClickResult {
  const base = clickDamage(state);
  const crit = rng() < CLICK_CRIT_CHANCE;

  return {
    amount: crit ? base * CLICK_CRIT_MULTIPLIER : base,
    crit,
  };
}

export type BuyAmount = number | "max";

/** Obergrenze für den Max-Kauf, damit die Schleife nie endlos läuft. */
const MAX_LEVELS_PER_BUY = 1000;

/** Gesamtkosten für `levels` Level (geometrische Reihe). */
export function adventurerCostForLevels(
  adventurer: Adventurer,
  levels: number,
): number {
  const base = adventurerCost(adventurer);
  const growth = ADVENTURER_COST_GROWTH;
  if (levels <= 1) return base * Math.max(0, levels);
  return (base * (Math.pow(growth, levels) - 1)) / (growth - 1);
}

/** Wie viele Level sind mit dem aktuellen Gold bezahlbar? */
export function maxAffordableLevels(
  state: GameState,
  adventurer: Adventurer,
): number {
  let levels = 0;
  let cost = adventurerCost(adventurer);
  let gold = state.gold;

  while (levels < MAX_LEVELS_PER_BUY && gold >= cost) {
    gold -= cost;
    levels += 1;
    cost *= ADVENTURER_COST_GROWTH;
  }

  return levels;
}

/** Wie viele Level würden mit der aktuellen Auswahl gekauft?
 *  Rekrutieren (Level 0) kauft immer nur 1 Level – egal welche Menge gewählt ist. */
export function plannedLevels(
  state: GameState,
  adventurer: Adventurer,
  amount: BuyAmount,
): number {
  if (adventurer.level === 0) return 1;
  if (amount !== "max") return amount;
  return Math.max(1, maxAffordableLevels(state, adventurer));
}

export function buyAdventurerLevels(
  state: GameState,
  adventurerId: string,
  amount: BuyAmount,
): boolean {
  const adventurer = state.adventurers.find((a) => a.id === adventurerId);
  if (!adventurer) return false;

  const levels =
    amount === "max" ? maxAffordableLevels(state, adventurer) : amount;
  if (levels <= 0) return false;

  const cost = adventurerCostForLevels(adventurer, levels);
  if (state.gold < cost) return false;

  state.gold -= cost;
  adventurer.level += levels;
  return true;
}

/** Kompatibilitäts-Wrapper: genau ein Level kaufen. */
export function buyAdventurerLevel(
  state: GameState,
  adventurerId: string,
): boolean {
  return buyAdventurerLevels(state, adventurerId, 1);
}
