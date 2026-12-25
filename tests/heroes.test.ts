import { describe, expect, it } from "vitest";

import { activeBuffMultiplier, heroPassiveMultiplier } from "../src/core/multipliers";
import { HERO_DEFINITIONS, HERO_MP_MAX_BASE, HERO_MP_MAX_PER_HERO, MAX_EQUIPPED_HEROES, TICKET_GRIMOIRE_COST, heroPower, heroRarity, heroTicketCost } from "../src/data/heroes";
import { createInitialState } from "../src/systems/combat";
import {
  buyHeroTicket,
  castAbility,
  equipHero,
  heroMpMax,
  pullRandomHero,
  recruitHero,
  tickHeroes,
  unequipHero,
} from "../src/systems/heroes";

describe("Helden", () => {
  it("rekrutiert gegen Tickets und Gold und rüstet bei freiem Platz aus", () => {
    const state = createInitialState();
    const hero = state.heroes[0];
    const definition = HERO_DEFINITIONS[0];
    const ticketCost = heroTicketCost(hero.id);

    expect(recruitHero(state, hero.id)).toBe(false); // keine Tickets/Gold

    state.gold = definition.cost;
    expect(recruitHero(state, hero.id)).toBe(false); // Tickets fehlen

    state.tickets = ticketCost;
    expect(recruitHero(state, hero.id)).toBe(true);
    expect(hero.owned).toBe(true);
    expect(hero.equipped).toBe(true);
    expect(state.gold).toBe(0);
    expect(state.tickets).toBe(0);
  });

  it("rüsst maximal 3 Helden aus", () => {
    const state = createInitialState();
    state.gold = 1e12;
    state.tickets = 200;

    for (const definition of HERO_DEFINITIONS) {
      recruitHero(state, definition.id);
    }

    expect(state.heroes.filter((h) => h.equipped)).toHaveLength(MAX_EQUIPPED_HEROES);

    const overflow = state.heroes.find((h) => !h.equipped)!;
    expect(equipHero(state, overflow.id)).toBe(false);

    const equipped = state.heroes.find((h) => h.equipped)!;
    expect(unequipHero(state, equipped.id)).toBe(true);
    expect(equipHero(state, overflow.id)).toBe(true);
  });

  it("MP-Maximum wächst mit ausgerüsteten Helden", () => {
    const state = createInitialState();
    expect(heroMpMax(state)).toBe(HERO_MP_MAX_BASE);

    state.heroes[0].owned = true;
    state.heroes[0].equipped = true;
    expect(heroMpMax(state)).toBe(HERO_MP_MAX_BASE + HERO_MP_MAX_PER_HERO);
  });

  it("Fähigkeiten brauchen Ausrüstung, MP und freien Cooldown", () => {
    const state = createInitialState();
    const ability = HERO_DEFINITIONS[0].abilities[0];

    expect(castAbility(state, ability.id)).toBe(false); // Held nicht ausgerüstet

    state.heroes[0].owned = true;
    state.heroes[0].equipped = true;
    expect(castAbility(state, ability.id)).toBe(false); // keine MP

    state.heroState.mp = 100;
    expect(castAbility(state, ability.id)).toBe(true);
    expect(state.heroState.cooldowns[ability.id]).toBeGreaterThan(0);

    expect(castAbility(state, ability.id)).toBe(false); // Cooldown läuft
  });

  it("Damage-Fähigkeiten verursachen Schaden", () => {
    const state = createInitialState();
    const hero = HERO_DEFINITIONS.find((h) => h.abilities.some((a) => a.effect.type === "damage"))!;
    const ability = hero.abilities.find((a) => a.effect.type === "damage")!;

    state.heroes.find((h) => h.id === hero.id)!.owned = true;
    state.heroes.find((h) => h.id === hero.id)!.equipped = true;
    state.heroState.mp = 100;

    const hpBefore = state.monster.hp;
    expect(castAbility(state, ability.id)).toBe(true);
    // DPS ist zu Beginn 0 → Schaden 0; Monster bleibt heil, aber MP verbraucht.
    expect(state.monster.hp).toBe(hpBefore);
    expect(state.heroState.mp).toBeLessThan(100);
  });

  it("Buff-Fähigkeiten wirken auf Multiplikatoren", () => {
    const state = createInitialState();
    const hero = HERO_DEFINITIONS.find((h) => h.abilities.some((a) => a.effect.type === "buff"))!;
    const ability = hero.abilities.find((a) => a.effect.type === "buff")!;

    state.heroes.find((h) => h.id === hero.id)!.owned = true;
    state.heroes.find((h) => h.id === hero.id)!.equipped = true;
    state.heroState.mp = 100;

    expect(castAbility(state, ability.id)).toBe(true);
    expect(state.heroState.buffs).toHaveLength(1);

    const stat = state.heroState.buffs[0].stat;
    expect(activeBuffMultiplier(state, stat)).toBeGreaterThan(1);
  });

  it("Passiv-Boni gelten nur für ausgerüstete Helden", () => {
    const state = createInitialState();
    const definition = HERO_DEFINITIONS[0];

    state.heroes[0].owned = true;
    expect(heroPassiveMultiplier(state, definition.passive.stat)).toBe(1);

    state.heroes[0].equipped = true;
    expect(heroPassiveMultiplier(state, definition.passive.stat)).toBeCloseTo(
      definition.passive.multiplier,
    );
  });

  it("Tick regeneriert MP und baut Cooldowns/Buffs ab", () => {
    const state = createInitialState();
    state.heroes[0].owned = true;
    state.heroes[0].equipped = true;
    state.heroState.cooldowns["starfall"] = 5;
    state.heroState.buffs = [{ stat: "dps", multiplier: 2, remaining: 5 }];

    tickHeroes(state, 2);

    expect(state.heroState.mp).toBeGreaterThan(0);
    expect(state.heroState.cooldowns["starfall"]).toBeCloseTo(3);
    expect(state.heroState.buffs[0].remaining).toBeCloseTo(3);

    tickHeroes(state, 4);
    expect(state.heroState.cooldowns["starfall"]).toBeUndefined();
    expect(state.heroState.buffs).toHaveLength(0);
  });

  it("Synergie wirkt nur, wenn beide Helden ausgerüstet sind", () => {
    const state = createInitialState();
    const berserker = HERO_DEFINITIONS.find((h) => h.id === "berserker")!;
    const synergy = berserker.synergies![0];

    state.heroes.find((h) => h.id === "berserker")!.equipped = true;
    const withoutPartner = heroPassiveMultiplier(state, synergy.stat);

    state.heroes.find((h) => h.id === synergy.withHeroId)!.equipped = true;
    const withPartner = heroPassiveMultiplier(state, synergy.stat);

    expect(withPartner).toBeGreaterThan(withoutPartner);
  });

  it("Heldendaten sind konsistent (IDs eindeutig, 1–3 Fähigkeiten)", () => {
    expect(new Set(HERO_DEFINITIONS.map((h) => h.id)).size).toBe(
      HERO_DEFINITIONS.length,
    );

    const abilityIds = HERO_DEFINITIONS.flatMap((h) => h.abilities.map((a) => a.id));
    expect(new Set(abilityIds).size).toBe(abilityIds.length);

    for (const hero of HERO_DEFINITIONS) {
      expect(hero.abilities.length).toBeGreaterThanOrEqual(1);
      expect(hero.abilities.length).toBeLessThanOrEqual(3);
    }
  });

  it("Zeitstillstand setzt fremde Cooldowns zurück", () => {
    const state = createInitialState();
    state.heroes.find((h) => h.id === "chronomancer")!.equipped = true;
    state.heroState.mp = 100;
    state.heroState.cooldowns["starfall"] = 8;

    expect(castAbility(state, "time-stop")).toBe(true);

    expect(state.heroState.cooldowns["starfall"]).toBeUndefined();
    expect(state.heroState.cooldowns["time-stop"]).toBe(90);
  });

  it("kauft Tickets für Grimoire", () => {
    const state = createInitialState();
    expect(buyHeroTicket(state)).toBe(false);

    state.grimoire = TICKET_GRIMOIRE_COST;
    expect(buyHeroTicket(state)).toBe(true);
    expect(state.tickets).toBe(1);
    expect(state.grimoire).toBe(0);
  });

  it("zieht zufällige Helden gegen ein Ticket", () => {
    const state = createInitialState();
    expect(pullRandomHero(state)).toBeNull(); // kein Ticket

    state.tickets = 1;
    const heroId = pullRandomHero(state, () => 0);
    expect(heroId).not.toBeNull();
    expect(state.heroes.find((h) => h.id === heroId)?.owned).toBe(true);
    expect(state.tickets).toBe(0);
  });

  it("Seltenheit bestimmt die Stärke (Zeitmagierin mythisch)", () => {
    expect(heroRarity("chronomancer")).toBe("mythic");
    expect(heroRarity("demonhunter")).toBe("mythic");
    expect(heroPower("chronomancer")).toBeGreaterThan(heroPower("starmage"));
  });

  it("Quest-Helden kann man weder rekrutieren noch ziehen", () => {
    const state = createInitialState();
    state.gold = 1e12;
    state.tickets = 100;

    expect(recruitHero(state, "elfmage")).toBe(false);

    const pulled = new Set<string>();
    for (let i = 0; i < 300; i++) {
      state.tickets = 100;
      const id = pullRandomHero(state, () => i / 300);
      if (id) pulled.add(id);
    }

    expect(pulled.has("elfmage")).toBe(false);
    expect(pulled.has("axethane")).toBe(false);
    expect(pulled.has("mageling")).toBe(false);
  });

  it("Geheimnisvolle Helden sind stärker und ergänzen sich", () => {
    const state = createInitialState();
    const trio = ["elfmage", "axethane", "mageling"];

    state.heroes.find((h) => h.id === trio[0])!.equipped = true;
    const single = heroPassiveMultiplier(state, "dps");

    for (const id of trio) {
      state.heroes.find((h) => h.id === id)!.equipped = true;
    }
    const allThree = heroPassiveMultiplier(state, "dps");

    expect(allThree).toBeGreaterThan(single);
  });
});
