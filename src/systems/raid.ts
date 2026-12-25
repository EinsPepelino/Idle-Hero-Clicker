import { globalMultiplier } from "../core/multipliers";
import type { GameState } from "../core/state";
import { AREAS, RAID_ARTIFACT_ROLLS, RAID_COOLDOWN_LOSS_MS, RAID_COOLDOWN_WIN_MS, RAID_GOLD_MULTIPLIER, RAID_TIMER_SECONDS } from "../data/combat";
import {
  RAID_BOSSES,
  RAID_DIFFICULTIES,
  type RaidBossDefinition,
  type RaidDifficulty,
  type RaidDifficultyDefinition,
} from "../data/raid-bosses";
import { rollArtifact } from "./artifacts";
import { goldReward } from "./combat";
import { addGold } from "./economy";

export interface RaidBossEntry {
  areaId: string;
  areaName: string;
  fromZone: number;
  boss: RaidBossDefinition;
}

/** Alle Raid-Bosse inklusive Gebiets-Info. */
export function allRaidBosses(): RaidBossEntry[] {
  return Object.entries(RAID_BOSSES).flatMap(([areaId, bosses]) => {
    const area = AREAS.find((a) => a.id === areaId);
    return bosses.map((boss) => ({
      areaId,
      areaName: area?.name ?? areaId,
      fromZone: area?.fromZone ?? 1,
      boss,
    }));
  });
}

/** Boss freigeschaltet, sobald man sein Gebiet erreicht hat? */
export function isRaidBossUnlocked(
  state: GameState,
  entry: RaidBossEntry,
): boolean {
  return state.maxZone >= entry.fromZone;
}

export function difficultyById(id: RaidDifficulty): RaidDifficultyDefinition {
  return RAID_DIFFICULTIES.find((d) => d.id === id) ?? RAID_DIFFICULTIES[0];
}

export function canStartRaid(state: GameState, now: number = Date.now()): boolean {
  return state.raid.boss === null && now >= state.raid.cooldownUntil;
}

export function startRaid(
  state: GameState,
  bossId: string,
  difficulty: RaidDifficulty,
  now: number = Date.now(),
): boolean {
  if (!canStartRaid(state, now)) return false;

  const entry = allRaidBosses().find((e) => e.boss.id === bossId);
  if (!entry || !isRaidBossUnlocked(state, entry)) return false;

  const diff = difficultyById(difficulty);
  const maxHp = entry.boss.hp * diff.hpMultiplier;

  state.raid.boss = { name: entry.boss.name, maxHp, hp: maxHp };
  state.raid.timeLeft = RAID_TIMER_SECONDS;
  state.raid.baseHp = entry.boss.hp;
  state.raid.rewardMultiplier = diff.dropMultiplier;
  return true;
}

export function damageRaidBoss(
  state: GameState,
  amount: number,
  now: number = Date.now(),
): void {
  const boss = state.raid.boss;
  if (!boss || amount <= 0) return;

  boss.hp = Math.max(0, boss.hp - amount);
  if (boss.hp > 0) return;

  // Sieg: Belohnungen (mit Drop-Faktor) + lange Abklingzeit
  const drops = state.raid.rewardMultiplier;
  addGold(
    state,
    goldReward(state.raid.baseHp) *
      RAID_GOLD_MULTIPLIER *
      globalMultiplier(state, "gold") *
      drops,
  );
  for (let i = 0; i < RAID_ARTIFACT_ROLLS * drops; i++) rollArtifact(state);
  state.materials["rune-shard"] = (state.materials["rune-shard"] ?? 0) + 3 * drops;

  state.stats.raidsWon += 1;
  state.raid.boss = null;
  state.raid.timeLeft = 0;
  state.raid.cooldownUntil = now + RAID_COOLDOWN_WIN_MS;
}

export function tickRaid(
  state: GameState,
  delta: number,
  now: number = Date.now(),
): void {
  if (!state.raid.boss) return;

  state.raid.timeLeft -= delta;
  if (state.raid.timeLeft > 0) return;

  // Niederlage: kürzere Abklingzeit, keine Belohnung
  state.raid.boss = null;
  state.raid.timeLeft = 0;
  state.raid.cooldownUntil = now + RAID_COOLDOWN_LOSS_MS;
}

export function raidCooldownLeft(
  state: GameState,
  now: number = Date.now(),
): number {
  return Math.max(0, state.raid.cooldownUntil - now);
}
