import type { GameState } from "../core/state";
import { ADVENTURER_DEFINITIONS } from "../data/adventurers";
import { HERO_DEFINITIONS } from "../data/heroes";
import {
  AREAS,
  BOSS_GOLD_MULTIPLIER,
  BOSS_HP_MULTIPLIER,
  BOSS_INTERVAL,
  BOSS_RETRY_COOLDOWN_SECONDS,
  BOSS_TIMER_SECONDS,
  GOLD_REWARD_RATE,
  MONSTERS_PER_ZONE,
  PHOENIX_HP_MULTIPLIER,
  PHOENIX_SPAWN_CHANCE,
  SHARD_DROP_CHANCE,
  SHARD_TOP_ZONES,
  TICKET_DROP_BASE_CHANCE,
  TICKET_DROP_CHANCE_PER_ZONE,
  TICKET_DROP_MAX_CHANCE,
  TICKET_DROP_MIN_ZONE,
  ZONE_HP_BASE,
  ZONE_HP_GROWTH,
  type AreaDefinition,
  type MonsterDefinition,
} from "../data/combat";
import { UPGRADE_DEFINITIONS } from "../data/upgrades";
import { DEFAULT_OVERALL_THEME_ID, OVERALL_THEMES } from "../data/themes";
import { ELF_DUST_DROP_CHANCE, MONSTER_DROPS, REGION_DROPS } from "../data/drops";
import { luckBonus, ticketRateMultiplier } from "../data/city";
import { bossTimerBonus, flatBonus, globalMultiplier } from "../core/multipliers";
import { addGold } from "./economy";
import { rollArtifact } from "./artifacts";

export function createInitialState(): GameState {
  const defaultOverallTheme =
    OVERALL_THEMES.find((theme) => theme.id === DEFAULT_OVERALL_THEME_ID) ??
    OVERALL_THEMES[0];

  const state: GameState = {
    gold: 0,
    shards: 0,
    tickets: 0,
    goldEarned: 0,
    lifetimeGold: 0,
    mana: 0,
    memories: 0,
    grimoire: 0,
    legacy: 0,
    glory: 0,
    myth: 0,
    manaEarned: 0,
    memoriesEarned: 0,
    grimoireEarned: 0,
    legacyEarned: 0,
    gloryEarned: 0,
    prestigeCount: 0,
    zone: 1,
    maxZone: 1,
    monstersInZone: 0,
    monster: { name: "", maxHp: 1, hp: 1 },
    boss: null,
    bossCooldown: 0,
    autoProgress: "advance",
    bossAutoRetry: false,
    volumes: { music: 50, sfx: 50 },
    numberFormat: "suffix",
    devTools: false,
    themeColor: defaultOverallTheme.themeColor,
    themeStyle: defaultOverallTheme.themeStyle,
    themeFont: defaultOverallTheme.themeFont,
    customHue: 45,
    battleTheme: defaultOverallTheme.battleTheme,
    battleHue: 200,
    overallTheme: defaultOverallTheme.id,
    effects: { screenShake: true, crit: true },
    clickAccumulator: 0,
    seenTutorials: [],
    adventurers: ADVENTURER_DEFINITIONS.map((definition) => ({
      ...definition,
      level: 0,
    })),
    upgrades: UPGRADE_DEFINITIONS.map((definition) => ({
      ...definition,
      purchased: false,
    })),
    trees: { l1: [], l2: [], l3: [], l4: [], l5: [], l6: [] },
    artifacts: [],
    artifactSlots: 2,
    pity: { legendary: 0, mythic: 0 },
    lastDrop: null,
    materials: {},
    expeditions: { active: [], slots: 1 },
    cityIndex: 0,
    mapFragments: 0,
    cityTree: [],
    cityUpgrades: {},
    raid: {
      boss: null,
      timeLeft: 0,
      cooldownUntil: 0,
      baseHp: 0,
      rewardMultiplier: 1,
    },
    stats: {
      playtimeSeconds: 0,
      monstersKilled: 0,
      bossesKilled: 0,
      raidsWon: 0,
      expeditionsCompleted: 0,
      artifactsFound: 0,
      dreamDustEarned: 0,
      offlineSessions: 0,
      highestZone: 1,
      dailyStreak: 0,
      lastDailyDate: "",
      dailyClaimedTotal: 0,
      loginDays: [],
    },
    unlockedAchievements: [],
    lastSeenAt: Date.now(),
    dreamDust: 0,
    offlineUpgrades: {},
    profileTitle: "",
    favoriteHeroId: "",
    heroes: HERO_DEFINITIONS.map((definition) => ({
      id: definition.id,
      owned: false,
      equipped: false,
    })),
    heroState: { mp: 0, cooldowns: {}, buffs: [] },
  };
  spawnMonster(state);
  return state;
}

export function monsterMaxHp(zone: number): number {
  return ZONE_HP_BASE * Math.pow(ZONE_HP_GROWTH, zone - 1);
}

export function goldReward(maxHp: number): number {
  return maxHp * GOLD_REWARD_RATE;
}

export function isBossZone(zone: number): boolean {
  return zone % BOSS_INTERVAL === 0;
}

/** Gebiet für eine Zone (Fallback: letztes Gebiet). */
export function areaForZone(zone: number): AreaDefinition {
  const area = AREAS.find((a) => zone >= a.fromZone && zone <= a.toZone);
  return area ?? AREAS[AREAS.length - 1];
}

function pickWeighted(
  pool: MonsterDefinition[],
  rng: () => number,
): MonsterDefinition {
  const totalWeight = pool.reduce((sum, m) => sum + m.weight, 0);

  let roll = rng() * totalWeight;
  for (const monster of pool) {
    roll -= monster.weight;
    if (roll < 0) return monster;
  }

  return pool[pool.length - 1];
}

/** Gewichtete Zufallsauswahl aus dem Monster-Pool des Gebiets. */
export function pickMonster(
  zone: number,
  rng: () => number = Math.random,
): MonsterDefinition {
  return pickWeighted(areaForZone(zone).monsters, rng);
}

/** Gewichtete Zufallsauswahl aus dem Boss-Pool des Gebiets. */
export function pickBoss(
  zone: number,
  rng: () => number = Math.random,
): MonsterDefinition {
  return pickWeighted(areaForZone(zone).bosses, rng);
}

export function spawnMonster(
  state: GameState,
  rng: () => number = Math.random,
): void {
  const maxHp = monsterMaxHp(state.zone);
  const area = areaForZone(state.zone);

  // Seltener Phönix im Drachenkamm (Elitegegner)
  if (area.id === "dragonridge" && rng() < PHOENIX_SPAWN_CHANCE) {
    const eliteHp = maxHp * PHOENIX_HP_MULTIPLIER;
    state.monster = { name: "Phönix", maxHp: eliteHp, hp: eliteHp };
    return;
  }

  state.monster = {
    name: pickMonster(state.zone, rng).name,
    maxHp,
    hp: maxHp,
  };
}

function spawnBoss(state: GameState): void {
  const maxHp = monsterMaxHp(state.zone) * BOSS_HP_MULTIPLIER;
  state.boss = {
    monster: {
      name: pickBoss(state.zone).name,
      maxHp,
      hp: maxHp,
    },
    timeLeft: BOSS_TIMER_SECONDS + bossTimerBonus(state),
  };
}

/** Erscheint der Boss? Nur in Boss-Zonen, im Vorwärts-Modus, ohne laufenden Cooldown. */
export function maybeSpawnBoss(state: GameState): void {
  if (state.boss || state.bossCooldown > 0) return;
  if (state.autoProgress !== "advance") return;
  if (state.monstersInZone < MONSTERS_PER_ZONE) return;
  if (!isBossZone(state.zone)) return;
  spawnBoss(state);
}

/** Regions- und Gegner-Drops auswürfeln und ins Material-Inventar legen. */
export function rollDrops(
  state: GameState,
  monsterName: string,
  rng: () => number = Math.random,
): string[] {
  const area = areaForZone(state.zone);
  const table = [
    ...(REGION_DROPS[area.id] ?? []),
    ...(MONSTER_DROPS[monsterName] ?? []),
    // Elfenstaub: 1-zu-1.000.000-Chance bei jedem Monster
    { materialId: "elf-dust", chance: ELF_DUST_DROP_CHANCE },
  ];

  const dropped: string[] = [];
  for (const drop of table) {
    if (rng() >= drop.chance) continue;

    const amount = drop.amount
      ? drop.amount.min +
        Math.floor(rng() * (drop.amount.max - drop.amount.min + 1))
      : 1;

    state.materials[drop.materialId] =
      (state.materials[drop.materialId] ?? 0) + amount;
    dropped.push(drop.materialId);
  }

  return dropped;
}

/** Seltener Splitter-Drop – nur in den 10 höchsten erreichten Zonen. */
export function maybeDropShard(
  state: GameState,
  rng: () => number = Math.random,
): boolean {
  if (state.zone < state.maxZone - (SHARD_TOP_ZONES - 1)) return false;
  if (rng() >= SHARD_DROP_CHANCE) return false;

  state.shards += 1;
  return true;
}

/** Ticket-Drop-Chance für die aktuelle Zone (0 unterhalb der Mindest-Zone). */
export function ticketDropChance(zone: number): number {
  if (zone < TICKET_DROP_MIN_ZONE) return 0;
  return Math.min(
    TICKET_DROP_MAX_CHANCE,
    TICKET_DROP_BASE_CHANCE +
      (zone - TICKET_DROP_MIN_ZONE) * TICKET_DROP_CHANCE_PER_ZONE,
  );
}

/** Sehr seltener Rekrutierungs-Ticket-Drop bei Bossen ab hohen Zonen. */
export function maybeDropTicket(
  state: GameState,
  rng: () => number = Math.random,
): boolean {
  const chance = Math.min(
    0.5,
    ticketDropChance(state.zone) * ticketRateMultiplier(state),
  );
  if (chance <= 0) return false;
  if (rng() >= chance) return false;

  state.tickets += 1;
  return true;
}

/** Manuell zwischen Zonen wechseln (z. B. zurück zum Farmen). */
export function changeZone(state: GameState, delta: number): boolean {
  const target = state.zone + delta;
  if (target < 1 || target > state.maxZone) return false;

  state.zone = target;
  state.monstersInZone = 0;
  state.boss = null;
  state.bossCooldown = 0;
  spawnMonster(state);
  return true;
}

/** Schaden auf das aktuelle Ziel (Boss oder normales Monster). */
export function damageTarget(state: GameState, amount: number): void {
  if (amount <= 0) return;
  if (state.boss) {
    damageBoss(state, amount);
  } else {
    damageMonster(state, amount);
  }
}

export function damageMonster(state: GameState, amount: number): void {
  if (amount <= 0 || state.monster.hp <= 0) return;
  state.monster.hp = Math.max(0, state.monster.hp - amount);
  if (state.monster.hp === 0) {
    onMonsterKilled(state);
  }
}

/** Zone erhöhen und die höchste erreichte Zone nachziehen. */
function advanceZone(state: GameState, amount = 1): void {
  state.zone += amount;
  state.maxZone = Math.max(state.maxZone, state.zone);
  state.stats.highestZone = Math.max(state.stats.highestZone ?? 0, state.maxZone);
}

function damageBoss(state: GameState, amount: number): void {
  const boss = state.boss;
  if (!boss || boss.monster.hp <= 0) return;

  boss.monster.hp = Math.max(0, boss.monster.hp - amount);
  if (boss.monster.hp > 0) return;

  // Boss besiegt → nächste Zone
  state.stats.bossesKilled += 1;
  rollDrops(state, boss.monster.name);
  addGold(
    state,
    goldReward(monsterMaxHp(state.zone)) *
      BOSS_GOLD_MULTIPLIER *
      globalMultiplier(state, "gold") +
      flatBonus(state, "gold"),
  );
  state.boss = null;
  advanceZone(state);
  state.monstersInZone = 0;
  rollArtifact(state); // Boss-Kills lassen Artefakte fallen
  const luck = luckBonus(state);
  if (luck > 0 && Math.random() < luck) rollArtifact(state);
  maybeDropShard(state);
  maybeDropTicket(state);
  spawnMonster(state);
}

function onMonsterKilled(state: GameState): void {
  state.stats.monstersKilled += 1;
  rollDrops(state, state.monster.name);
  addGold(
    state,
    goldReward(state.monster.maxHp) * globalMultiplier(state, "gold") +
      flatBonus(state, "gold"),
  );
  maybeDropShard(state);

  if (state.autoProgress === "advance" && state.monstersInZone < MONSTERS_PER_ZONE) {
    state.monstersInZone += 1;

    if (state.monstersInZone >= MONSTERS_PER_ZONE && !isBossZone(state.zone)) {
      advanceZone(state);
      state.monstersInZone = 0;
    }
  }

  maybeSpawnBoss(state);
  if (!state.boss) spawnMonster(state);
}

/** Boss-Timer und Retry-Cooldown pro Tick fortschreiben. */
export function tickCombat(state: GameState, delta: number): void {
  // Rekord-Zone laufend nachziehen (deckt auch Dev-/Teleport-Pfade ab)
  state.stats.highestZone = Math.max(state.stats.highestZone ?? 0, state.maxZone);

  // Cooldown zuerst, damit eine Niederlage im selben Tick nicht sofort abklingt.
  if (!state.boss && state.bossCooldown > 0) {
    state.bossCooldown = Math.max(0, state.bossCooldown - delta);
  }

  if (state.boss) {
    state.boss.timeLeft -= delta;
    if (state.boss.timeLeft <= 0) {
      onBossFailed(state);
    }
  }

  maybeSpawnBoss(state);
}

function onBossFailed(state: GameState): void {
  state.boss = null;

  if (state.bossAutoRetry) {
    state.bossCooldown = BOSS_RETRY_COOLDOWN_SECONDS;
  } else {
    state.zone = Math.max(1, state.zone - 1);
    state.monstersInZone = 0;
    state.autoProgress = "repeat";
  }

  spawnMonster(state);
}
