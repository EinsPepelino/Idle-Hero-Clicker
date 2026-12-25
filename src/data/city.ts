import type { GameState, MultiplierStat } from "../core/state";

/** Ab dieser Zone kann man in die erste Stadt reisen. */
export const CITY_REQUIRE_ZONE = 200;

/** Jede weitere Stadt erhöht die Zonen-Anforderung. */
export const CITY_REQUIRE_ZONE_STEP = 50;

/** Zonen-Anforderung für die nächste Stadt. */
export function cityRequireZone(cityIndex: number): number {
  return CITY_REQUIRE_ZONE + cityIndex * CITY_REQUIRE_ZONE_STEP;
}

/** Dauerhafter Währungs-Boost pro Stadt (×2). */
export function cityCurrencyBoost(state: GameState): number {
  return Math.pow(2, state.cityIndex);
}

/** Dauerhafter Kampf-Boost pro Stadt (×1,5 auf DPS & Klick). */
export function cityCombatBoost(state: GameState): number {
  return Math.pow(1.5, state.cityIndex);
}

/** Nach einer Reise: Artefakt-Buffs erst ab dieser Zone wieder aktiv. */
export const ARTIFACT_UNSEAL_ZONE = 100;

/** Nach einer Reise: Helden erst ab dieser Zone wieder nutzbar. */
export const HERO_UNSEAL_ZONE = 150;

export type CityEffect =
  | { type: "multiplier"; stat: MultiplierStat; multiplier: number }
  | { type: "startingZone"; zones: number }
  | { type: "ticketRate"; multiplier: number }
  | { type: "luck"; bonus: number };

export interface CityUpgradeDefinition {
  id: string;
  name: string;
  description: string;
  effect: CityEffect;
  baseCost: number;
  costGrowth: number;
  maxLevel: number;
}

/** Levelbare Upgrades – bezahlt mit Karten-Fragmenten. */
export const CITY_UPGRADES: CityUpgradeDefinition[] = [
  {
    id: "city-dps",
    name: "Stadtwappen: Macht",
    description: "+25 % DPS pro Level",
    effect: { type: "multiplier", stat: "dps", multiplier: 1.25 },
    baseCost: 1,
    costGrowth: 1.6,
    maxLevel: 20,
  },
  {
    id: "city-gold",
    name: "Stadtwappen: Reichtum",
    description: "+25 % Gold pro Level",
    effect: { type: "multiplier", stat: "gold", multiplier: 1.25 },
    baseCost: 1,
    costGrowth: 1.6,
    maxLevel: 20,
  },
  {
    id: "city-mana",
    name: "Stadtwappen: Magie",
    description: "+25 % Mana-Gewinn pro Level",
    effect: { type: "multiplier", stat: "mana", multiplier: 1.25 },
    baseCost: 2,
    costGrowth: 1.7,
    maxLevel: 20,
  },
  {
    id: "city-start",
    name: "Kartenkunde",
    description: "+5 Start-Zonen pro Level",
    effect: { type: "startingZone", zones: 5 },
    baseCost: 3,
    costGrowth: 2,
    maxLevel: 10,
  },
  {
    id: "city-tickets",
    name: "Gilden-Kontakte",
    description: "+25 % Ticket-Rate pro Level",
    effect: { type: "ticketRate", multiplier: 1.25 },
    baseCost: 5,
    costGrowth: 2,
    maxLevel: 8,
  },
  {
    id: "city-luck",
    name: "Glücksbringer",
    description: "+10 % Glück pro Level",
    effect: { type: "luck", bonus: 0.1 },
    baseCost: 4,
    costGrowth: 1.8,
    maxLevel: 10,
  },
  {
    id: "city-click",
    name: "Stadtwappen: Faust",
    description: "+50 % Klick-Schaden pro Level",
    effect: { type: "multiplier", stat: "click", multiplier: 1.5 },
    baseCost: 3,
    costGrowth: 1.8,
    maxLevel: 20,
  },
  {
    id: "city-dps-2",
    name: "Stadtwappen: Übermacht",
    description: "×2 DPS pro Level",
    effect: { type: "multiplier", stat: "dps", multiplier: 2 },
    baseCost: 15,
    costGrowth: 1.9,
    maxLevel: 10,
  },
  {
    id: "city-start-2",
    name: "Fernstraßen",
    description: "+10 Start-Zonen pro Level",
    effect: { type: "startingZone", zones: 10 },
    baseCost: 8,
    costGrowth: 1.8,
    maxLevel: 10,
  },
];

export interface CityTreeNodeDefinition {
  id: string;
  name: string;
  description: string;
  cost: number;
  requires: string[];
  effect: CityEffect;
}

/** Einmalige Stadt-Tree-Knoten (Karten-Fragmente). */
export const CITY_TREE: CityTreeNodeDefinition[] = [
  {
    id: "city-root",
    name: "Stadttor",
    description: "+50 % Gold",
    cost: 2,
    requires: [],
    effect: { type: "multiplier", stat: "gold", multiplier: 1.5 },
  },
  {
    id: "city-might",
    name: "Wappen der Stadt",
    description: "×2 DPS",
    cost: 3,
    requires: ["city-root"],
    effect: { type: "multiplier", stat: "dps", multiplier: 2 },
  },
  {
    id: "city-fortune",
    name: "Handelsprivileg",
    description: "×2 Gold",
    cost: 4,
    requires: ["city-root"],
    effect: { type: "multiplier", stat: "gold", multiplier: 2 },
  },
  {
    id: "city-scout",
    name: "Späher-Netzwerk",
    description: "+10 Start-Zonen",
    cost: 5,
    requires: ["city-might"],
    effect: { type: "startingZone", zones: 10 },
  },
  {
    id: "city-guild",
    name: "Gildenpakt",
    description: "+50 % Ticket-Rate",
    cost: 6,
    requires: ["city-fortune"],
    effect: { type: "ticketRate", multiplier: 1.5 },
  },
  {
    id: "city-luck-node",
    name: "Sternzeichen",
    description: "+20 % Glück",
    cost: 8,
    requires: ["city-scout", "city-guild"],
    effect: { type: "luck", bonus: 0.2 },
  },
  {
    id: "city-fist",
    name: "Faust der Städte",
    description: "×2 Klick-Schaden",
    cost: 12,
    requires: ["city-might"],
    effect: { type: "multiplier", stat: "click", multiplier: 2 },
  },
  {
    id: "city-double-fist",
    name: "Doppelfaust",
    description: "×3 Klick-Schaden",
    cost: 25,
    requires: ["city-fist"],
    effect: { type: "multiplier", stat: "click", multiplier: 3 },
  },
  {
    id: "city-dominion",
    name: "Herrschaft der Städte",
    description: "×10 DPS",
    cost: 15,
    requires: ["city-luck-node"],
    effect: { type: "multiplier", stat: "dps", multiplier: 10 },
  },
  {
    id: "city-gilded-roads",
    name: "Vergoldete Straßen",
    description: "×4 Gold",
    cost: 15,
    requires: ["city-luck-node"],
    effect: { type: "multiplier", stat: "gold", multiplier: 4 },
  },
  {
    id: "city-star-crown",
    name: "Sternenkrone",
    description: "×4 Mana-Gewinn",
    cost: 15,
    requires: ["city-luck-node"],
    effect: { type: "multiplier", stat: "mana", multiplier: 4 },
  },
  {
    id: "city-eternal-gate",
    name: "Tor ins Endlose",
    description: "+25 Start-Zonen",
    cost: 40,
    requires: ["city-dominion", "city-gilded-roads", "city-star-crown"],
    effect: { type: "startingZone", zones: 25 },
  },
];

/** Level eines Stadt-Upgrades. */
export function cityUpgradeLevel(state: GameState, upgradeId: string): number {
  return state.cityUpgrades[upgradeId] ?? 0;
}

/** Kosten der nächsten Stufe. */
export function cityUpgradeCost(
  definition: CityUpgradeDefinition,
  level: number,
): number {
  return Math.ceil(
    definition.baseCost * Math.pow(definition.costGrowth, level),
  );
}

/** Alle Effekt-Träger (Upgrades mit Level + gelernte Tree-Knoten). */
function cityEffects(
  state: GameState,
): { effect: CityEffect; count: number }[] {
  const effects: { effect: CityEffect; count: number }[] = [];

  for (const definition of CITY_UPGRADES) {
    const level = cityUpgradeLevel(state, definition.id);
    if (level > 0) effects.push({ effect: definition.effect, count: level });
  }

  for (const id of state.cityTree) {
    const node = CITY_TREE.find((n) => n.id === id);
    if (node) effects.push({ effect: node.effect, count: 1 });
  }

  return effects;
}

/** Produkt aller Stadt-Multiplikatoren für einen Stat. */
export function cityMultiplier(state: GameState, stat: MultiplierStat): number {
  return cityEffects(state).reduce((result, entry) => {
    if (entry.effect.type !== "multiplier" || entry.effect.stat !== stat) {
      return result;
    }
    return result * Math.pow(entry.effect.multiplier, entry.count);
  }, 1);
}

/** Zusätzliche Start-Zonen nach einem Reset. */
export function startingZoneBonus(state: GameState): number {
  return cityEffects(state).reduce((sum, entry) => {
    return entry.effect.type === "startingZone"
      ? sum + entry.effect.zones * entry.count
      : sum;
  }, 0);
}

/** Produkt aller Ticket-Raten-Boni. */
export function ticketRateMultiplier(state: GameState): number {
  return cityEffects(state).reduce((result, entry) => {
    return entry.effect.type === "ticketRate"
      ? result * Math.pow(entry.effect.multiplier, entry.count)
      : result;
  }, 1);
}

/** Glück-Bonus (Chance auf einen Extra-Artefakt-Wurf, gedeckelt). */
export function luckBonus(state: GameState): number {
  const sum = cityEffects(state).reduce((result, entry) => {
    return entry.effect.type === "luck"
      ? result + entry.effect.bonus * entry.count
      : result;
  }, 0);

  return Math.min(0.75, sum);
}

/** Voraussetzungen (Stadt-Tree-Knoten) je levelbarem Upgrade. */
export const CITY_UPGRADE_REQUIRES: Record<string, string[]> = {
  "city-dps": ["city-might"],
  "city-gold": ["city-fortune"],
  "city-mana": ["city-dps"],
  "city-start": ["city-scout"],
  "city-tickets": ["city-guild"],
  "city-luck": ["city-start", "city-tickets"],
  "city-click": ["city-fist"],
  "city-dps-2": ["city-dominion"],
  "city-start-2": ["city-eternal-gate"],
};

/** Positionen der Stadt-Tree-Knoten (Gitterzellen). */
export const CITY_LAYOUT: Record<string, { x: number; y: number }> = {  "city-root": { x: 0, y: 0 },
  "city-fortune": { x: -1, y: 1 },
  "city-might": { x: 1, y: 1 },
  "city-guild": { x: -2, y: 2 },
  "city-scout": { x: 2, y: 2 },
  "city-luck-node": { x: 0, y: 3 },

  "city-dps": { x: -1, y: -1 },
  "city-gold": { x: 1, y: -1 },
  "city-mana": { x: -2, y: 0 },
  "city-start": { x: 2, y: 0 },
  "city-tickets": { x: 0, y: -2 },
  "city-luck": { x: 0, y: -3 },

  "city-fist": { x: 2, y: 1 },
  "city-double-fist": { x: 3, y: 1 },
  "city-dominion": { x: 0, y: 4 },
  "city-gilded-roads": { x: -1, y: 4 },
  "city-star-crown": { x: 1, y: 4 },
  "city-eternal-gate": { x: 0, y: 5 },
  "city-click": { x: 0, y: -4 },
  "city-dps-2": { x: -2, y: 4 },
  "city-start-2": { x: 1, y: 5 },
};

/** Namen der Städte (Frieren-inspiriert), zyklisch mit Nummerierung. */
export const CITY_NAMES = [
  "Äußerst",
  "Vorig",
  "Grafschaft Granat",
  "Riegel",
  "Waal",
  "Ende",
];

/** Eindeutiger Stadtname zu einem Index (z. B. "Äußerst", … , "Äußerst 2"). */
export function cityName(cityIndex: number): string {
  const base = CITY_NAMES[cityIndex % CITY_NAMES.length];
  const cycle = Math.floor(cityIndex / CITY_NAMES.length);
  return cycle === 0 ? base : `${base} ${cycle + 1}`;
}
