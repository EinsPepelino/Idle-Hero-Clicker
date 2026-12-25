import { describe, expect, it } from "vitest";

import {
  RAID_COOLDOWN_LOSS_MS,
  RAID_COOLDOWN_WIN_MS,
  RAID_TIMER_SECONDS,
} from "../src/data/combat";
import { createInitialState } from "../src/systems/combat";
import {
  allRaidBosses,
  canStartRaid,
  damageRaidBoss,
  isRaidBossUnlocked,
  raidCooldownLeft,
  startRaid,
  tickRaid,
} from "../src/systems/raid";

describe("Boss-Raid", () => {
  it("startet einen gewählten Boss mit fester HP", () => {
    const state = createInitialState();
    expect(startRaid(state, "elder-forest-spirit", "normal", 0)).toBe(true);

    const entry = allRaidBosses().find((e) => e.boss.id === "elder-forest-spirit")!;
    expect(state.raid.boss?.name).toBe(entry.boss.name);
    expect(state.raid.boss?.maxHp).toBe(entry.boss.hp);
    expect(state.raid.timeLeft).toBe(RAID_TIMER_SECONDS);
    expect(startRaid(state, "wolf-lord", "normal", 0)).toBe(false); // läuft schon
  });

  it("Schwer ist 10× stärker, gibt aber nur 3× Drops", () => {
    const normal = createInitialState();
    const hard = createInitialState();

    startRaid(normal, "elder-forest-spirit", "normal", 0);
    startRaid(hard, "elder-forest-spirit", "hard", 0);

    expect(hard.raid.boss!.maxHp).toBeCloseTo(normal.raid.boss!.maxHp * 10);

    damageRaidBoss(normal, normal.raid.boss!.maxHp, 0);
    damageRaidBoss(hard, hard.raid.boss!.maxHp, 0);

    expect(normal.materials["rune-shard"]).toBe(3);
    expect(hard.materials["rune-shard"]).toBe(9);
    expect(hard.gold).toBeCloseTo(normal.gold * 3);
  });

  it("ist erst nach Erreichen des Gebiets freigeschaltet", () => {
    const state = createInitialState();
    const ruinsBoss = allRaidBosses().find((e) => e.areaId === "ruins")!;

    expect(isRaidBossUnlocked(state, ruinsBoss)).toBe(false);
    expect(startRaid(state, ruinsBoss.boss.id, "normal", 0)).toBe(false);

    state.maxZone = 26;
    expect(isRaidBossUnlocked(state, ruinsBoss)).toBe(true);
    expect(startRaid(state, ruinsBoss.boss.id, "normal", 0)).toBe(true);
  });

  it("Sieg gibt Belohnungen und 1 h Abklingzeit", () => {
    const state = createInitialState();
    startRaid(state, "elder-forest-spirit", "normal", 0);
    const goldBefore = state.gold;

    damageRaidBoss(state, state.raid.boss!.maxHp, 5000);

    expect(state.raid.boss).toBeNull();
    expect(state.gold).toBeGreaterThan(goldBefore);
    expect(state.artifacts.length).toBeGreaterThan(0);
    expect(state.raid.cooldownUntil).toBe(5000 + RAID_COOLDOWN_WIN_MS);
    expect(canStartRaid(state, 5000)).toBe(false);
  });

  it("Niederlage nach Zeitlimit gibt 15 min Abklingzeit", () => {
    const state = createInitialState();
    startRaid(state, "elder-forest-spirit", "normal", 0);

    tickRaid(state, RAID_TIMER_SECONDS + 1, 2000);

    expect(state.raid.boss).toBeNull();
    expect(state.raid.cooldownUntil).toBe(2000 + RAID_COOLDOWN_LOSS_MS);
    expect(raidCooldownLeft(state, 2000)).toBe(RAID_COOLDOWN_LOSS_MS);
  });

  it("blockiert den Start während der Abklingzeit", () => {
    const state = createInitialState();
    state.raid.cooldownUntil = 10000;

    expect(canStartRaid(state, 5000)).toBe(false);
    expect(canStartRaid(state, 10000)).toBe(true);
  });
});
