import { describe, expect, it } from "vitest";

import type { GameState } from "../src/core/state";
import {
  BOSS_HP_MULTIPLIER,
  BOSS_RETRY_COOLDOWN_SECONDS,
  BOSS_TIMER_SECONDS,
  MONSTERS_PER_ZONE,
  PHOENIX_HP_MULTIPLIER,
  SHARD_DROP_CHANCE,
  ZONE_HP_BASE,
  ZONE_HP_GROWTH,
} from "../src/data/combat";
import {
  changeZone,
  createInitialState,
  damageMonster,
  damageTarget,
  goldReward,
  isBossZone,
  maybeDropShard,
  maybeDropTicket,
  monsterMaxHp,
  spawnMonster,
  ticketDropChance,
  tickCombat,
} from "../src/systems/combat";

describe("monsterMaxHp", () => {
  it("startet in Zone 1 mit den Basis-HP", () => {
    expect(monsterMaxHp(1)).toBe(ZONE_HP_BASE);
  });

  it("wächst exponentiell pro Zone", () => {
    expect(monsterMaxHp(2)).toBeCloseTo(ZONE_HP_BASE * ZONE_HP_GROWTH);
    expect(monsterMaxHp(3)).toBeCloseTo(ZONE_HP_BASE * ZONE_HP_GROWTH ** 2);
  });
});

describe("damageMonster", () => {
  it("spawnt beim Kill ein neues Monster und vergibt Gold", () => {
    const state = createInitialState();
    const maxHp = state.monster.maxHp;

    damageMonster(state, maxHp);

    expect(state.monster.maxHp).toBe(maxHp);
    expect(state.monster.hp).toBe(maxHp);
    expect(state.gold).toBeCloseTo(goldReward(maxHp));
    expect(state.monstersInZone).toBe(1);
  });

  it("erhöht die Zone nach 10 besiegten Monstern", () => {
    const state = createInitialState();

    for (let i = 0; i < MONSTERS_PER_ZONE; i++) {
      damageMonster(state, state.monster.maxHp);
    }

    expect(state.zone).toBe(2);
    expect(state.monstersInZone).toBe(0);
    expect(state.monster.maxHp).toBeCloseTo(monsterMaxHp(2));
  });

  it("ignoriert Schaden von 0 oder weniger", () => {
    const state = createInitialState();
    const hpBefore = state.monster.hp;

    damageMonster(state, 0);
    damageMonster(state, -5);

    expect(state.monster.hp).toBe(hpBefore);
    expect(state.gold).toBe(0);
  });
});

describe("Bosse", () => {
  /** Spielt 5 Zonen durch, sodass in Zone 5 der Boss erscheint. */
  function killToBoss(state: GameState): void {
    for (let i = 0; i < 5 * MONSTERS_PER_ZONE; i++) {
      damageMonster(state, state.monster.maxHp);
    }
  }

  it("kennt Boss-Zonen (jede 5.)", () => {
    expect(isBossZone(5)).toBe(true);
    expect(isBossZone(10)).toBe(true);
    expect(isBossZone(4)).toBe(false);
  });

  it("erscheint nach 10 Monstern in Zone 5", () => {
    const state = createInitialState();
    killToBoss(state);

    expect(state.zone).toBe(5);
    expect(state.boss).not.toBeNull();
    expect(state.boss?.monster.maxHp).toBeCloseTo(
      monsterMaxHp(5) * BOSS_HP_MULTIPLIER,
    );
    expect(state.boss?.timeLeft).toBe(BOSS_TIMER_SECONDS);
  });

  it("Sieg bringt die nächste Zone", () => {
    const state = createInitialState();
    killToBoss(state);

    damageTarget(state, state.boss!.monster.maxHp);

    expect(state.boss).toBeNull();
    expect(state.zone).toBe(6);
    expect(state.monstersInZone).toBe(0);
  });

  it("Niederlage wirft eine Zone zurück und schaltet auf Wiederholen", () => {
    const state = createInitialState();
    killToBoss(state);

    tickCombat(state, BOSS_TIMER_SECONDS + 1);

    expect(state.boss).toBeNull();
    expect(state.zone).toBe(4);
    expect(state.autoProgress).toBe("repeat");
  });

  it("Boss-Retry versucht den Boss nach Cooldown erneut", () => {
    const state = createInitialState();
    state.bossAutoRetry = true;
    killToBoss(state);

    tickCombat(state, BOSS_TIMER_SECONDS + 1);
    expect(state.boss).toBeNull();
    expect(state.zone).toBe(5);
    expect(state.bossCooldown).toBeCloseTo(BOSS_RETRY_COOLDOWN_SECONDS);

    tickCombat(state, BOSS_RETRY_COOLDOWN_SECONDS + 0.1);
    expect(state.boss).not.toBeNull();
    expect(state.boss?.timeLeft).toBeCloseTo(BOSS_TIMER_SECONDS);
  });
});

describe("Zonen-Navigation", () => {
  it("wechselt eine Zone zurück", () => {
    const state = createInitialState();
    state.zone = 11;
    state.maxZone = 11;

    expect(changeZone(state, -1)).toBe(true);
    expect(state.zone).toBe(10);
  });

  it("verhindert Rückwärts unter Zone 1", () => {
    const state = createInitialState();
    expect(changeZone(state, -1)).toBe(false);
    expect(state.zone).toBe(1);
  });

  it("erlaubt Vorwärts nur bis zur höchsten erreichten Zone", () => {
    const state = createInitialState();
    expect(changeZone(state, 1)).toBe(false);

    state.maxZone = 3;
    expect(changeZone(state, 1)).toBe(true);
    expect(state.zone).toBe(2);
  });

  it("setzt Boss und Fortschritt beim Wechsel zurück", () => {
    const state = createInitialState();
    state.maxZone = 10;
    state.zone = 10;
    state.monstersInZone = 10;
    state.boss = { monster: { name: "Test", maxHp: 10, hp: 10 }, timeLeft: 20 };

    expect(changeZone(state, -1)).toBe(true);
    expect(state.boss).toBeNull();
    expect(state.monstersInZone).toBe(0);
  });
});

describe("Phönix", () => {
  it("spawnt selten im Drachenkamm als Elite", () => {
    const state = createInitialState();
    state.zone = 130; // Drachenkamm

    spawnMonster(state, () => 0);
    expect(state.monster.name).toBe("Phönix");
    expect(state.monster.maxHp).toBeCloseTo(
      monsterMaxHp(130) * PHOENIX_HP_MULTIPLIER,
    );

    spawnMonster(state, () => 0.5);
    expect(state.monster.name).not.toBe("Phönix");
  });
});

describe("Sternensplitter", () => {
  it("droppt nur in den 10 höchsten erreichten Zonen", () => {
    const state = createInitialState();
    state.maxZone = 25;
    state.zone = 15;

    expect(maybeDropShard(state, () => 0)).toBe(false);

    state.zone = 16; // 10 höchste Zonen: 16–25
    expect(maybeDropShard(state, () => 0)).toBe(true);
    expect(state.shards).toBe(1);
  });

  it("hat eine 1-zu-200-Chance", () => {
    const state = createInitialState();

    expect(maybeDropShard(state, () => SHARD_DROP_CHANCE - 0.0001)).toBe(true);
    expect(maybeDropShard(state, () => SHARD_DROP_CHANCE + 0.0001)).toBe(false);
  });
});

describe("Ticket-Drops", () => {
  it("droppt erst ab Zone 150", () => {
    const state = createInitialState();
    state.zone = 149;

    expect(ticketDropChance(149)).toBe(0);
    expect(maybeDropTicket(state, () => 0)).toBe(false);
    expect(state.tickets).toBe(0);
  });

  it("wird mit höheren Zonen wahrscheinlicher", () => {
    expect(ticketDropChance(150)).toBeCloseTo(0.005);
    expect(ticketDropChance(200)).toBeGreaterThan(ticketDropChance(150));
    expect(ticketDropChance(10000)).toBeCloseTo(0.05); // Deckel
  });

  it("droppt bei Erfolg ein Ticket", () => {
    const state = createInitialState();
    state.zone = 150;

    expect(maybeDropTicket(state, () => 0.001)).toBe(true);
    expect(state.tickets).toBe(1);
    expect(maybeDropTicket(state, () => 0.99)).toBe(false);
  });
});
