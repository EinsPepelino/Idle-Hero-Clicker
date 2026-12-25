import { ACHIEVEMENT_BONUS_PER_ACHIEVEMENT } from "../data/achievements";
import { ARTIFACTS, FUSION_BASE_MULTIPLIER } from "../data/artifacts";
import {
  ARTIFACT_UNSEAL_ZONE,
  HERO_UNSEAL_ZONE,
  cityCombatBoost,
  cityCurrencyBoost,
  cityMultiplier,
} from "../data/city";
import { HERO_DEFINITIONS, heroPower } from "../data/heroes";
import { TREE_NODES } from "../data/tree";
import type { GameState, MultiplierStat, TreeNode } from "./state";

/** Produkt aller gekauften normalen Upgrades für einen Stat. */
export function upgradeMultiplier(
  state: GameState,
  stat: MultiplierStat,
): number {
  let result = 1;

  for (const upgrade of state.upgrades) {
    if (!upgrade.purchased) continue;
    if (upgrade.effect.type !== "multiplier" || upgrade.effect.stat !== stat) continue;
    result *= upgrade.effect.multiplier;
  }

  return result;
}

/** Alle gelernten Tree-Knoten über alle Prestige-Layer hinweg. */
function learnedTreeNodes(state: GameState): TreeNode[] {
  const ids = [
    ...state.trees.l1,
    ...state.trees.l2,
    ...state.trees.l3,
    ...state.trees.l4,
    ...state.trees.l5,
    ...state.trees.l6,
  ];

  return ids
    .map((id) => TREE_NODES.find((n) => n.id === id))
    .filter((node): node is TreeNode => node !== undefined);
}

/** Produkt aller gelernten Tree-Knoten für einen Stat. */
export function treeMultiplier(
  state: GameState,
  stat: MultiplierStat,
): number {
  return learnedTreeNodes(state).reduce((multiplier, node) => {
    if (node.effect.type !== "multiplier" || node.effect.stat !== stat) {
      return multiplier;
    }
    return multiplier * node.effect.multiplier;
  }, 1);
}

/** Errungenschafts-Bonus: +1 % auf alle Werte je freigeschalteter Errungenschaft. */
export function achievementMultiplier(state: GameState): number {
  return 1 + state.unlockedAchievements.length * ACHIEVEMENT_BONUS_PER_ACHIEVEMENT;
}

/** Produkt aller aktiven Multiplikatoren (Upgrades + Tree + Artefakte + Helden + Stadt) für einen Stat. */
export function globalMultiplier(
  state: GameState,
  stat: MultiplierStat,
): number {
  // Pro Stadt: ×2 auf Währungen, ×1,5 auf DPS & Klick
  const cityBoost =
    stat === "dps" || stat === "click"
      ? cityCombatBoost(state)
      : cityCurrencyBoost(state);

  return (
    upgradeMultiplier(state, stat) *
    treeMultiplier(state, stat) *
    artifactMultiplier(state, stat) *
    heroPassiveMultiplier(state, stat) *
    activeBuffMultiplier(state, stat) *
    cityMultiplier(state, stat) *
    achievementMultiplier(state) *
    cityBoost
  );
}

/** Passiv-Boni (inkl. Synergien) ausgerüsteter Helden für einen Stat. */
export function heroPassiveMultiplier(
  state: GameState,
  stat: MultiplierStat,
): number {
  // Nach einer Stadt-Reise sind Helden bis Zone 150 versiegelt.
  if (state.cityIndex > 0 && state.zone < HERO_UNSEAL_ZONE) return 1;

  let result = 1;

  for (const hero of state.heroes) {
    if (!hero.equipped) continue;

    const definition = HERO_DEFINITIONS.find((d) => d.id === hero.id);
    if (!definition) continue;

    const power = heroPower(definition.id);

    if (definition.passive.stat === stat) {
      result *= 1 + (definition.passive.multiplier - 1) * power;
    }

    for (const bonus of definition.bonusPassives ?? []) {
      if (bonus.stat !== stat) continue;
      result *= 1 + (bonus.multiplier - 1) * power;
    }

    for (const synergy of definition.synergies ?? []) {
      if (synergy.stat !== stat) continue;
      const partnerEquipped = state.heroes.some(
        (h) => h.equipped && h.id === synergy.withHeroId,
      );
      if (partnerEquipped) result *= 1 + (synergy.multiplier - 1) * power;
    }
  }

  return result;
}

/** Aktive Buffs (Fähigkeiten) für einen Stat. */
export function activeBuffMultiplier(
  state: GameState,
  stat: MultiplierStat,
): number {
  if (state.cityIndex > 0 && state.zone < HERO_UNSEAL_ZONE) return 1;

  return state.heroState.buffs
    .filter((buff) => buff.stat === stat)
    .reduce((multiplier, buff) => multiplier * buff.multiplier, 1);
}

/** Summe aller flachen Boni aus dem Tree für einen Stat. */
export function flatBonus(state: GameState, stat: MultiplierStat): number {
  return learnedTreeNodes(state).reduce((sum, node) => {
    if (node.effect.type !== "flat" || node.effect.stat !== stat) return sum;
    return sum + node.effect.amount;
  }, 0);
}

/** Produkt aller ausgerüsteten Artefakte für einen Stat. */
export function artifactMultiplier(
  state: GameState,
  stat: MultiplierStat,
): number {
  // Nach einer Stadt-Reise sind Artefakt-Buffs bis Zone 100 versiegelt.
  if (state.cityIndex > 0 && state.zone < ARTIFACT_UNSEAL_ZONE) return 1;

  let multiplier = 1;

  for (const instance of state.artifacts) {
    if (!instance.equipped) continue;

    const definition = ARTIFACTS.find((d) => d.id === instance.id);
    if (!definition) continue;

    const fusionFactor = Math.pow(FUSION_BASE_MULTIPLIER, instance.fusions);
    for (const effect of definition.effects) {
      if (effect.stat !== stat) continue;
      multiplier *= 1 + effect.value * fusionFactor;
    }
  }

  return multiplier;
}

/** Startgold nach einem Prestige (aus dem Tree). */
export function startingGold(state: GameState): number {
  return learnedTreeNodes(state).reduce((sum, node) => {
    return node.effect.type === "startingGold" ? sum + node.effect.amount : sum;
  }, 0);
}

/** Zusätzliche Sekunden für das Boss-Zeitlimit (aus dem Tree). */
export function bossTimerBonus(state: GameState): number {
  return learnedTreeNodes(state).reduce((sum, node) => {
    return node.effect.type === "bossTimer" ? sum + node.effect.seconds : sum;
  }, 0);
}

/** Zusätzliche Artefakt-Slots aus dem Tree. */
export function artifactSlotBonus(state: GameState): number {
  return learnedTreeNodes(state).reduce((sum, node) => {
    return node.effect.type === "artifactSlot" ? sum + node.effect.amount : sum;
  }, 0);
}

/** Zusätzliche Start-Zonen aus dem Tree. */
export function treeStartingZones(state: GameState): number {
  return learnedTreeNodes(state).reduce((sum, node) => {
    return node.effect.type === "startingZone" ? sum + node.effect.zones : sum;
  }, 0);
}

/** Klicks pro Sekunde aus Auto-Clicker-Upgrades (Gold-Upgrades + Tree + Artefakte). */
export function autoClickerCps(state: GameState): number {
  let cps = 0;

  for (const upgrade of state.upgrades) {
    if (upgrade.purchased && upgrade.effect.type === "autoClicker") {
      cps += upgrade.effect.cps;
    }
  }

  for (const node of learnedTreeNodes(state)) {
    if (node.effect.type === "autoClicker") cps += node.effect.cps;
  }

  return cps + artifactCps(state);
}

/** Flache CPS aus ausgerüsteten Artefakten (Fusion verdoppelt sie). */
export function artifactCps(state: GameState): number {
  let cps = 0;

  for (const instance of state.artifacts) {
    if (!instance.equipped) continue;

    const definition = ARTIFACTS.find((d) => d.id === instance.id);
    if (!definition) continue;

    const fusionFactor = Math.pow(FUSION_BASE_MULTIPLIER, instance.fusions);
    for (const effect of definition.effects) {
      if (effect.stat !== "cps") continue;
      cps += effect.value * fusionFactor;
    }
  }

  return cps;
}
