import type { GameState, Hero } from "../core/state";
import { HERO_UNSEAL_ZONE } from "../data/city";
import {
  HERO_DEFINITIONS,
  HERO_MP_MAX_BASE,
  HERO_MP_MAX_PER_HERO,
  HERO_MP_REGEN,
  HERO_PULL_WEIGHTS,
  MAX_EQUIPPED_HEROES,
  TICKET_GRIMOIRE_COST,
  heroPower,
  heroRarity,
  heroTicketCost,
  type AbilityEffect,
  type HeroAbilityDefinition,
  type HeroDefinition,
} from "../data/heroes";
import { totalDps } from "./adventurers";
import { damageTarget } from "./combat";

export function heroById(heroId: string): HeroDefinition | undefined {
  return HERO_DEFINITIONS.find((definition) => definition.id === heroId);
}

export function abilityById(
  abilityId: string,
): HeroAbilityDefinition | undefined {
  return HERO_DEFINITIONS.flatMap((definition) => definition.abilities).find(
    (ability) => ability.id === abilityId,
  );
}

export function equippedHeroes(state: GameState): Hero[] {
  return state.heroes.filter((hero) => hero.equipped);
}

export function heroMpMax(state: GameState): number {
  return HERO_MP_MAX_BASE + HERO_MP_MAX_PER_HERO * equippedHeroes(state).length;
}

export function recruitHero(state: GameState, heroId: string): boolean {
  const hero = state.heroes.find((h) => h.id === heroId);
  const definition = heroById(heroId);
  if (!hero || !definition || hero.owned) return false;
  if (definition.questOnly) return false; // nur per Quest
  if (state.gold < definition.cost) return false;

  const ticketCost = heroTicketCost(heroId);
  if (state.tickets < ticketCost) return false;

  state.tickets -= ticketCost;
  state.gold -= definition.cost;
  hero.owned = true;

  if (equippedHeroes(state).length < MAX_EQUIPPED_HEROES) {
    hero.equipped = true;
  }
  return true;
}

export function equipHero(state: GameState, heroId: string): boolean {
  const hero = state.heroes.find((h) => h.id === heroId);
  if (!hero || !hero.owned || hero.equipped) return false;
  if (equippedHeroes(state).length >= MAX_EQUIPPED_HEROES) return false;

  hero.equipped = true;
  return true;
}

export function unequipHero(state: GameState, heroId: string): boolean {
  const hero = state.heroes.find((h) => h.id === heroId);
  if (!hero || !hero.equipped) return false;

  hero.equipped = false;
  return true;
}

/** Ist die Fähigkeit über einen ausgerüsteten Helden verfügbar? */
export function isAbilityEquipped(state: GameState, abilityId: string): boolean {
  return equippedHeroes(state).some((hero) =>
    heroById(hero.id)?.abilities.some((ability) => ability.id === abilityId),
  );
}

export function castAbility(state: GameState, abilityId: string): boolean {
  const ability = abilityById(abilityId);
  if (!ability) return false;
  // Nach einer Stadt-Reise sind Helden bis Zone 150 versiegelt.
  if (state.cityIndex > 0 && state.zone < HERO_UNSEAL_ZONE) return false;
  if (!isAbilityEquipped(state, abilityId)) return false;
  if ((state.heroState.cooldowns[abilityId] ?? 0) > 0) return false;
  if (state.heroState.mp < ability.mpCost) return false;

  const owner = HERO_DEFINITIONS.find((definition) =>
    definition.abilities.some((a) => a.id === abilityId),
  );
  const power = owner ? heroPower(owner.id) : 1;

  state.heroState.mp -= ability.mpCost;
  applyAbilityEffect(state, ability.effect, power);
  // Eigenen Cooldown erst nach dem Effekt setzen –
  // Zeitstillstand würde sich sonst selbst zurücksetzen.
  state.heroState.cooldowns[abilityId] = ability.cooldownSeconds;

  return true;
}

function applyAbilityEffect(
  state: GameState,
  effect: AbilityEffect,
  power: number,
): void {
  switch (effect.type) {
    case "damage":
      damageTarget(state, totalDps(state) * effect.dpsSeconds * power);
      break;
    case "buff":
      state.heroState.buffs.push({
        stat: effect.stat,
        multiplier: 1 + (effect.multiplier - 1) * power,
        remaining: effect.durationSeconds,
      });
      break;
    case "mpRestore":
      state.heroState.mp = Math.min(
        heroMpMax(state),
        state.heroState.mp + effect.amount * power,
      );
      break;
    case "resetCooldowns":
      state.heroState.cooldowns = {};
      break;
  }
}

/** Kauft ein Rekrutierungs-Ticket für Grimoire. */
export function buyHeroTicket(state: GameState): boolean {
  if (state.grimoire < TICKET_GRIMOIRE_COST) return false;

  state.grimoire -= TICKET_GRIMOIRE_COST;
  state.tickets += 1;
  return true;
}

/** Noch nicht besessene, ziehbare Helden (ohne Quest-Helden). */
export function pullableHeroes(state: GameState): Hero[] {
  return state.heroes.filter((hero) => {
    if (hero.owned) return false;
    const definition = heroById(hero.id);
    return definition !== undefined && !definition.questOnly;
  });
}

/** Zieht einen zufälligen noch nicht rekrutierten Helden (1 Ticket). */
export function pullRandomHero(
  state: GameState,
  rng: () => number = Math.random,
): string | null {
  if (state.tickets < 1) return null;

  const unowned = pullableHeroes(state);
  if (unowned.length === 0) return null;

  state.tickets -= 1;

  const weighted = unowned.map((hero) => ({
    hero,
    weight: HERO_PULL_WEIGHTS[heroRarity(hero.id)] ?? 1,
  }));
  const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = rng() * total;

  for (const entry of weighted) {
    roll -= entry.weight;
    if (roll < 0) {
      entry.hero.owned = true;
      if (equippedHeroes(state).length < MAX_EQUIPPED_HEROES) {
        entry.hero.equipped = true;
      }
      return entry.hero.id;
    }
  }

  return null;
}

/** MP-Regeneration, Cooldowns und Buff-Dauer fortschreiben. */
export function tickHeroes(state: GameState, delta: number): void {
  const maxMp = heroMpMax(state);
  state.heroState.mp = Math.min(maxMp, state.heroState.mp + HERO_MP_REGEN * delta);

  for (const [id, remaining] of Object.entries(state.heroState.cooldowns)) {
    const next = remaining - delta;
    if (next <= 0) delete state.heroState.cooldowns[id];
    else state.heroState.cooldowns[id] = next;
  }

  for (const buff of state.heroState.buffs) buff.remaining -= delta;
  state.heroState.buffs = state.heroState.buffs.filter((buff) => buff.remaining > 0);
}
