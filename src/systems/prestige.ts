import { flatBonus, globalMultiplier, startingGold, treeStartingZones } from "../core/multipliers";
import type { GameState } from "../core/state";
import { startingZoneBonus, ticketRateMultiplier, cityCurrencyBoost } from "../data/city";
import { PRESTIGE_GOLD_DIVISOR, PRESTIGE_MANA_DIVISOR } from "../data/prestige";
import { spawnMonster } from "./combat";

/** Mana, das eine Wiedergeburt (L1) jetzt bringen würde. */
export function manaGain(state: GameState): number {
  const base = Math.floor(Math.sqrt(state.goldEarned / PRESTIGE_GOLD_DIVISOR));
  // Ohne verdientes Gold kein Prestige – verhindert endlose Flat-Mana-Loops.
  if (base < 1) return 0;
  return Math.floor(base * globalMultiplier(state, "mana")) + flatBonus(state, "mana");
}

export function canPrestige(state: GameState): boolean {
  return manaGain(state) >= 1;
}

/** Erinnerungen (L2), die ein Aufstieg jetzt bringen würde. */
export function memoryGain(state: GameState): number {
  return Math.floor(
    Math.sqrt(state.manaEarned / PRESTIGE_MANA_DIVISOR) * cityCurrencyBoost(state),
  );
}

export function canAscend(state: GameState): boolean {
  return memoryGain(state) >= 1;
}

/** Grimoire (L3), das eine Transzendenz jetzt bringen würde. */
export function grimoireGain(state: GameState): number {
  return Math.floor(
    Math.log10(state.memoriesEarned + 1) * cityCurrencyBoost(state),
  );
}

export function canTranscend(state: GameState): boolean {
  return grimoireGain(state) >= 1;
}

/** Kampf-Run zurücksetzen (gemeinsam für alle Layer). */
function resetRun(state: GameState): void {
  const startZone = 1 + startingZoneBonus(state) + treeStartingZones(state);
  state.zone = startZone;
  state.maxZone = startZone;
  state.monstersInZone = 0;
  state.boss = null;
  state.bossCooldown = 0;
  state.goldEarned = 0;

  for (const adventurer of state.adventurers) adventurer.level = 0;
  for (const upgrade of state.upgrades) upgrade.purchased = false;

  state.gold = startingGold(state);
  spawnMonster(state);
}

/** L1: Mana kassieren, Run zurücksetzen. Mana-Tree bleibt. */
export function prestige(state: GameState): boolean {
  if (!canPrestige(state)) return false;

  const gain = manaGain(state);
  state.mana += gain;
  state.manaEarned += gain;
  state.prestigeCount += 1;

  resetRun(state);
  return true;
}

/** L2: Erinnerungen kassieren, Mana und Mana-Tree zurücksetzen. */
export function ascend(state: GameState): boolean {
  if (!canAscend(state)) return false;

  const gain = memoryGain(state);
  state.memories += gain;
  state.memoriesEarned += gain;
  state.prestigeCount += 1;

  state.mana = 0;
  state.manaEarned = 0;
  state.trees.l1 = [];

  resetRun(state);
  return true;
}

/** L3: Grimoire kassieren, alles darunter (L1 + L2) zurücksetzen. */
export function transcend(state: GameState): boolean {
  if (!canTranscend(state)) return false;

  const gain = grimoireGain(state);
  state.grimoire += gain;
  state.grimoireEarned += gain;
  state.prestigeCount += 1;

  // Seltene Rekrutierungs-Tickets für Helden (Stadt-Upgrades erhöhen die Rate)
  state.tickets += Math.max(1, Math.floor(ticketRateMultiplier(state)));

  state.memories = 0;
  state.memoriesEarned = 0;
  state.trees.l2 = [];

  state.mana = 0;
  state.manaEarned = 0;
  state.trees.l1 = [];

  resetRun(state);
  return true;
}

/** Vermächtnis (L4), das ein Reset jetzt bringen würde. */
export function legacyGain(state: GameState): number {
  return Math.floor(
    Math.sqrt(state.grimoireEarned / 10) * cityCurrencyBoost(state),
  );
}

export function canClaimLegacy(state: GameState): boolean {
  return legacyGain(state) >= 1;
}

/** L4: Vermächtnis kassieren, L1–L3 komplett zurücksetzen. */
export function claimLegacy(state: GameState): boolean {
  if (!canClaimLegacy(state)) return false;

  const gain = legacyGain(state);
  state.legacy += gain;
  state.legacyEarned += gain;
  state.grimoireEarned = 0;
  state.prestigeCount += 1;

  state.grimoire = 0;
  state.memories = 0;
  state.memoriesEarned = 0;
  state.mana = 0;
  state.manaEarned = 0;
  state.trees.l1 = [];
  state.trees.l2 = [];
  state.trees.l3 = [];

  resetRun(state);
  return true;
}

// ---------------------------------------------------------------------------
// L5 (Ruhm) und L6 (Mythos) – freigeschaltet über Stadt-Resets
// ---------------------------------------------------------------------------

/** Ruhm (L5), den ein Reset jetzt bringen würde – ab Stadt 1. */
export function gloryGain(state: GameState): number {
  return Math.floor(Math.sqrt(state.legacyEarned / 5));
}

export function canClaimGlory(state: GameState): boolean {
  return state.cityIndex >= 1 && gloryGain(state) >= 1;
}

/** Setzt alle Layer unterhalb von L5 zurück (L1–L4 inklusive Trees). */
function resetBelowL5(state: GameState): void {
  state.legacy = 0;
  state.grimoire = 0;
  state.memories = 0;
  state.mana = 0;
  state.manaEarned = 0;
  state.memoriesEarned = 0;
  state.grimoireEarned = 0;
  state.trees.l1 = [];
  state.trees.l2 = [];
  state.trees.l3 = [];
  state.trees.l4 = [];
  resetRun(state);
}

/** L5: Ruhm kassieren, L1–L4 zurücksetzen. */
export function claimGlory(state: GameState): boolean {
  if (!canClaimGlory(state)) return false;

  const gain = gloryGain(state);
  state.glory += gain;
  state.gloryEarned += gain;
  state.legacyEarned = 0;
  state.prestigeCount += 1;

  resetBelowL5(state);
  return true;
}

/** Mythos (L6), den ein Reset jetzt bringen würde – ab Stadt 3. */
export function mythGain(state: GameState): number {
  return Math.floor(Math.log10(state.gloryEarned + 1));
}

export function canClaimMyth(state: GameState): boolean {
  return state.cityIndex >= 3 && mythGain(state) >= 1;
}

/** L6: Mythos kassieren, L1–L5 zurücksetzen. */
export function claimMyth(state: GameState): boolean {
  if (!canClaimMyth(state)) return false;

  const gain = mythGain(state);
  state.myth += gain;
  state.gloryEarned = 0;
  state.prestigeCount += 1;

  state.glory = 0;
  state.trees.l5 = [];
  state.legacyEarned = 0;

  resetBelowL5(state);
  return true;
}
