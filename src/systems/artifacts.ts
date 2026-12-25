import type { ArtifactRarity, GameState } from "../core/state";
import {
  ARTIFACTS,
  ARTIFACT_PULL_COST,
  FUSION_COPIES,
  FUSION_GOLD_BY_RARITY,
  FUSION_GOLD_GROWTH,
  HARD_PITY,
  MYSTERIOUS_ROLL_ODDS,
  RARITY_WEIGHTS,
  SOFT_PITY,
  type ArtifactDefinition,
} from "../data/artifacts";
import { luckBonus } from "../data/city";
import { artifactSlotBonus } from "../core/multipliers";

/** Alle Raritäten, die beim Roll auftreten können. */
type RollableRarity = ArtifactRarity;

/** Reihenfolge beim Ziehen (höchste Rarität zuletzt). */
const PICK_ORDER: RollableRarity[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythic",
  "mysterious",
];

/** Aktuelle Chance einer Rarität in Prozent (mit Soft-Pity). */
export function softPityChance(
  rarity: "legendary" | "mythic",
  counter: number,
): number {
  const segments = SOFT_PITY[rarity];
  let chance = segments[0].fromChance;

  for (const segment of segments) {
    if (counter < segment.start) break;

    if (counter >= segment.end) {
      chance = segment.toChance;
      continue;
    }

    const t = (counter - segment.start) / (segment.end - segment.start);
    chance = segment.fromChance + (segment.toChance - segment.fromChance) * t;
  }

  return chance;
}

/** Chancen aller rollbaren Raritäten (Summe 100). */
export function rarityChances(
  state: GameState,
): Record<RollableRarity, number> {
  const legendary = softPityChance("legendary", state.pity.legendary);
  const mythic = softPityChance("mythic", state.pity.mythic);
  const mysterious = 100 / MYSTERIOUS_ROLL_ODDS;

  const rest = Math.max(0, 100 - legendary - mythic - mysterious);

  const baseRest = RARITY_WEIGHTS.filter(
    (w) => w.rarity !== "legendary" && w.rarity !== "mythic",
  ).reduce((sum, w) => sum + w.weight, 0);

  const chances = {} as Record<RollableRarity, number>;
  chances.legendary = legendary;
  chances.mythic = mythic;
  chances.mysterious = mysterious;

  for (const { rarity, weight } of RARITY_WEIGHTS) {
    if (rarity === "legendary" || rarity === "mythic") continue;
    chances[rarity] = (weight / baseRest) * rest;
  }

  return chances;
}

function pickRarity(
  chances: Record<RollableRarity, number>,
  rng: () => number,
): RollableRarity {
  const total = PICK_ORDER.reduce((sum, rarity) => sum + chances[rarity], 0);
  let roll = rng() * total;

  for (const rarity of PICK_ORDER) {
    roll -= chances[rarity];
    if (roll < 0) return rarity;
  }

  return "common";
}

function pickArtifact(
  rarity: RollableRarity,
  rng: () => number,
): ArtifactDefinition {
  const pool = ARTIFACTS.filter((a) => a.rarity === rarity && !a.craftOnly);
  const index = Math.min(Math.floor(rng() * pool.length), pool.length - 1);
  return pool[index];
}

/**
 * Ein Artefakt-Wurf: natürliche Rarität ziehen, Pity-Zähler pflegen und
 * bei erreichter Hard-Pity ein Extra-Item vergeben.
 */
export function rollArtifact(
  state: GameState,
  rng: () => number = Math.random,
): ArtifactDefinition[] {
  const drops: ArtifactDefinition[] = [];

  const natural = pickRarity(rarityChances(state), rng);
  drops.push(pickArtifact(natural, rng));

  // Legendär-Pity
  if (natural === "legendary") {
    state.pity.legendary = 0;
  } else {
    state.pity.legendary += 1;
    if (state.pity.legendary >= HARD_PITY.legendary) {
      drops.push(pickArtifact("legendary", rng));
      state.pity.legendary = 0;
    }
  }

  // Mythisch-Pity
  if (natural === "mythic") {
    state.pity.mythic = 0;
  } else {
    state.pity.mythic += 1;
    if (state.pity.mythic >= HARD_PITY.mythic) {
      drops.push(pickArtifact("mythic", rng));
      state.pity.mythic = 0;
    }
  }

  for (const drop of drops) {
    grantArtifact(state, drop.id);
  }
  state.stats.artifactsFound += drops.length;

  return drops;
}

/** Fügt ein Artefakt ins Inventar (Kopien stapeln, Auto-Ausrüsten bei freiem Slot). */
export function grantArtifact(state: GameState, artifactId: string): void {
  const definition = ARTIFACTS.find((d) => d.id === artifactId);
  if (!definition) return;

  const existing = state.artifacts.find((a) => a.id === definition.id);

  if (existing) {
    existing.copies += 1;
  } else {
    const equippedCount = state.artifacts.filter((a) => a.equipped).length;
    state.artifacts.push({
      id: definition.id,
      copies: 1,
      fusions: 0,
      equipped: equippedCount < state.artifactSlots + artifactSlotBonus(state),
    });
  }

  state.lastDrop = definition.name;
}

/**
 * Zieht `count` Artefakte gegen Sternensplitter.
 * Gibt die Drops zurück oder null, wenn zu wenig Splitter da sind.
 */
export function pullArtifacts(
  state: GameState,
  count: number,
  rng: () => number = Math.random,
): ArtifactDefinition[] | null {
  if (count <= 0) return null;

  const cost = ARTIFACT_PULL_COST * count;
  if (state.shards < cost) return null;

  state.shards -= cost;

  const drops: ArtifactDefinition[] = [];
  const luck = luckBonus(state);

  for (let i = 0; i < count; i++) {
    drops.push(...rollArtifact(state, rng));
    if (luck > 0 && rng() < luck) drops.push(...rollArtifact(state, rng));
  }
  return drops;
}

export function equipArtifact(state: GameState, artifactId: string): boolean {
  const instance = state.artifacts.find((a) => a.id === artifactId);
  if (!instance || instance.equipped) return false;

  const equippedCount = state.artifacts.filter((a) => a.equipped).length;
  if (equippedCount >= state.artifactSlots + artifactSlotBonus(state)) return false;

  instance.equipped = true;
  return true;
}

export function unequipArtifact(state: GameState, artifactId: string): boolean {
  const instance = state.artifacts.find((a) => a.id === artifactId);
  if (!instance || !instance.equipped) return false;

  instance.equipped = false;
  return true;
}

/** Goldkosten der nächsten Fusion dieses Artefakts. */
export function fusionCost(instance: { id: string; fusions: number }): number {
  const definition = ARTIFACTS.find((d) => d.id === instance.id);
  if (!definition) return Infinity;
  return (
    FUSION_GOLD_BY_RARITY[definition.rarity] *
    Math.pow(FUSION_GOLD_GROWTH, instance.fusions)
  );
}

/** Fusion möglich? Es muss mindestens 1 Kopie übrig bleiben. */
export function canFuse(state: GameState, artifactId: string): boolean {
  const instance = state.artifacts.find((a) => a.id === artifactId);
  if (!instance) return false;
  if (instance.copies - FUSION_COPIES < 1) return false;
  return state.gold >= fusionCost(instance);
}

/** Verschmilzt 3 Kopien gegen Gold zu einem Fusionsrang (Effekt ×2 pro Rang). */
export function fuseArtifact(state: GameState, artifactId: string): boolean {
  if (!canFuse(state, artifactId)) return false;

  const instance = state.artifacts.find((a) => a.id === artifactId);
  if (!instance) return false;

  state.gold -= fusionCost(instance);
  instance.copies -= FUSION_COPIES;
  instance.fusions += 1;
  return true;
}
