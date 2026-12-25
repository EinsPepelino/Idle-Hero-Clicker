import type { GameState } from "../core/state";
import {
  CITY_TREE,
  CITY_UPGRADES,
  CITY_UPGRADE_REQUIRES,
  cityRequireZone,
  cityUpgradeCost,
  cityUpgradeLevel,
  startingZoneBonus,
} from "../data/city";
import { spawnMonster } from "./combat";

export function canTravelToNextCity(state: GameState): boolean {
  return state.maxZone >= cityRequireZone(state.cityIndex);
}

/** Karten-Fragmente, die eine Reise einbringt. */
export function cityFragmentsGain(state: GameState): number {
  if (!canTravelToNextCity(state)) return 0;
  return Math.max(1, Math.floor(state.maxZone / 10));
}

/**
 * Harter Reset: reist in die nächste Stadt.
 * Artefakt-Buffs sind danach bis Zone 100 versiegelt, Helden bis Zone 150.
 */
export function travelToNextCity(state: GameState): boolean {
  if (!canTravelToNextCity(state)) return false;

  state.mapFragments += cityFragmentsGain(state);
  state.cityIndex += 1;

  // Alles unterhalb der Stadt zurücksetzen
  state.mana = 0;
  state.memories = 0;
  state.grimoire = 0;
  state.legacy = 0;
  state.manaEarned = 0;
  state.memoriesEarned = 0;
  state.grimoireEarned = 0;
  state.goldEarned = 0;
  state.trees.l1 = [];
  state.trees.l2 = [];
  state.trees.l3 = [];
  state.trees.l4 = [];

  for (const adventurer of state.adventurers) adventurer.level = 0;
  for (const upgrade of state.upgrades) upgrade.purchased = false;

  // Helden & Artefakte bleiben im Inventar, sind aber zonengebunden versiegelt.
  for (const hero of state.heroes) hero.equipped = false;
  state.heroState = { mp: 0, cooldowns: {}, buffs: [] };
  state.pity = { legendary: 0, mythic: 0 };

  state.raid.boss = null;
  state.raid.timeLeft = 0;

  const startZone = 1 + startingZoneBonus(state);
  state.zone = startZone;
  state.maxZone = startZone;
  state.monstersInZone = 0;
  state.boss = null;
  state.bossCooldown = 0;
  state.gold = 0;
  spawnMonster(state);

  return true;
}

/** Kauft eine Stufe eines levelbaren Stadt-Upgrades. */
export function buyCityUpgrade(state: GameState, upgradeId: string): boolean {
  const definition = CITY_UPGRADES.find((u) => u.id === upgradeId);
  if (!definition) return false;
  if (!isCityUpgradeAvailable(state, upgradeId)) return false;

  const level = cityUpgradeLevel(state, upgradeId);
  if (level >= definition.maxLevel) return false;

  const cost = cityUpgradeCost(definition, level);
  if (state.mapFragments < cost) return false;

  state.mapFragments -= cost;
  state.cityUpgrades[upgradeId] = level + 1;
  return true;
}

/** Ist das Upgrade im Stadt-Tree freigeschaltet? */
export function isCityUpgradeAvailable(
  state: GameState,
  upgradeId: string,
): boolean {
  const requires = CITY_UPGRADE_REQUIRES[upgradeId] ?? [];
  return requires.every((required) => state.cityTree.includes(required));
}

export function isCityTreeNodeAvailable(state: GameState, nodeId: string): boolean {
  const node = CITY_TREE.find((n) => n.id === nodeId);
  if (!node || state.cityTree.includes(nodeId)) return false;
  return node.requires.every((required) => state.cityTree.includes(required));
}

/** Lernt einen einmaligen Stadt-Tree-Knoten. */
export function buyCityTreeNode(state: GameState, nodeId: string): boolean {
  const node = CITY_TREE.find((n) => n.id === nodeId);
  if (!node || !isCityTreeNodeAvailable(state, nodeId)) return false;
  if (state.mapFragments < node.cost) return false;

  state.mapFragments -= node.cost;
  state.cityTree.push(nodeId);
  return true;
}
