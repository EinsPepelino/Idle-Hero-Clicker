import type { GameState, MultiplierStat, TreeNode } from "../../src/core/state";
import { ARTIFACTS, ARTIFACT_PULL_COST, type ArtifactDefinition } from "../../src/data/artifacts";
import { TREE_NODES } from "../../src/data/tree";
import {
  adventurerCost,
  buyAdventurerLevels,
  clickDamage,
  rollClickDamage,
  totalDps,
} from "../../src/systems/adventurers";
import { runAutoClicker } from "../../src/systems/auto-clicker";
import {
  equipArtifact,
  pullArtifacts,
  unequipArtifact,
} from "../../src/systems/artifacts";
import { createInitialState, damageTarget, tickCombat } from "../../src/systems/combat";
import { castAbility, tickHeroes, buyHeroTicket, equipHero, recruitHero, unequipHero } from "../../src/systems/heroes";
import { HERO_DEFINITIONS, MAX_EQUIPPED_HEROES, heroPower, heroTicketCost } from "../../src/data/heroes";
import {
  ascend,
  canAscend,
  canClaimGlory,
  canClaimLegacy,
  canClaimMyth,
  canPrestige,
  canTranscend,
  claimGlory,
  claimLegacy,
  claimMyth,
  gloryGain,
  grimoireGain,
  legacyGain,
  manaGain,
  memoryGain,
  mythGain,
  prestige,
  transcend,
} from "../../src/systems/prestige";
import { buyTreeNode, isTreeNodeAvailable } from "../../src/systems/tree";
import {
  buyCityTreeNode,
  buyCityUpgrade,
  canTravelToNextCity,
  isCityTreeNodeAvailable,
  isCityUpgradeAvailable,
  travelToNextCity,
} from "../../src/systems/city";
import {
  CITY_TREE,
  CITY_UPGRADES,
  cityUpgradeCost,
  cityUpgradeLevel,
} from "../../src/data/city";
import { buyUpgrade, isUpgradeUnlocked } from "../../src/systems/upgrades";
import {
  OFFLINE_UPGRADES,
  buyOfflineUpgrade,
  runOfflineSession,
} from "../../src/systems/offline";

/**
 * Vergleicht drei Strategien über 6 Stunden aktives Spielen:
 * Mana-Boost, Gold-Boost und Schaden.
 */

declare const process: { env: Record<string, string | undefined> };

const DT = 0.1; // Simulationsschritt in Sekunden
/** Laufzeit in Stunden (Standard 6, per SIM_HOURS überschreibbar). */
const HOURS = Number(process.env.SIM_HOURS ?? 6);
const TOTAL_SECONDS = HOURS * 60 * 60;
/** AFK-Gesamtzeit (Standard 0, per SIM_AFK_HOURS): wird in ≤8h-Sessions
 *  gleichmäßig über die aktive Spielzeit verteilt (echtes Offline-System). */
const AFK_HOURS = Number(process.env.SIM_AFK_HOURS ?? 0);
const AFK_SECONDS = AFK_HOURS * 60 * 60;
const AFK_CHUNK_SECONDS = 8 * 60 * 60;
const AFK_CHUNKS = AFK_SECONDS > 0 ? Math.ceil(AFK_SECONDS / AFK_CHUNK_SECONDS) : 0;
const AFK_INTERVAL =
  AFK_CHUNKS > 0 ? TOTAL_SECONDS / (AFK_CHUNKS + 1) : Number.POSITIVE_INFINITY;
const CLICKS_PER_SECOND = 5; // aktiver Spieler
const SNAPSHOT_INTERVAL = 2 * 60 * 60;
const STUCK_SECONDS = 5 * 60;
const SEED = 12345;

type Strategy = "mana" | "gold" | "damage" | "adaptive";

const STRATEGY_LABELS: Record<Strategy, string> = {
  mana: "Mana-Boost",
  gold: "Gold-Boost",
  damage: "Schaden",
  adaptive: "Anpassungsfähig",
};

const STRATEGY_PRIORITY: Record<Strategy, MultiplierStat[]> = {
  mana: ["mana", "dps", "gold", "click"],
  gold: ["gold", "dps", "mana", "click"],
  damage: ["dps", "click", "mana", "gold"],
  // Basis; für "adaptive" wird die Priorität dynamisch bestimmt.
  adaptive: ["gold", "dps", "mana", "click"],
};

/**
 * Aktuelle Stat-Priorität:
 * - feste Strategien: statische Reihenfolge
 * - adaptiv: vor einem Mana-Reset Mana, bei zähen Monstern DPS, sonst Gold
 */
function priorityFor(
  strategy: Strategy,
  state: GameState,
  stuck: boolean,
): MultiplierStat[] {
  if (strategy !== "adaptive") return STRATEGY_PRIORITY[strategy];

  if (stuck && canPrestige(state)) return ["mana", "gold", "dps", "click"];
  if (state.monster.hp > totalDps(state) * 5) return ["dps", "click", "gold", "mana"];
  return ["gold", "dps", "mana", "click"];
}

/** Deterministischer Zufall, damit alle Strategien fair verglichen werden. */
function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmt(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
  return value.toFixed(1);
}

/** Kauft Upgrades und Abenteurer-Level, solange Gold da ist. */
function spendGold(state: GameState): void {
  for (const upgrade of state.upgrades) {
    if (
      !upgrade.purchased &&
      isUpgradeUnlocked(state, upgrade) &&
      state.gold >= upgrade.cost
    ) {
      buyUpgrade(state, upgrade.id);
    }
  }

  for (let guard = 0; guard < 100; guard++) {
    let target: GameState["adventurers"][number] | null = null;

    for (let i = state.adventurers.length - 1; i >= 0; i--) {
      const adventurer = state.adventurers[i];
      if (state.gold >= adventurerCost(adventurer)) {
        target = adventurer;
        break;
      }
    }

    if (!target) return;
    buyAdventurerLevels(state, target.id, 1);
  }
}

/** Bewertet einen Tree-Knoten nach Priorität (kleiner = wichtiger). */
function nodeStrategyScore(node: TreeNode, priorities: MultiplierStat[]): number {
  let stat: MultiplierStat;
  switch (node.effect.type) {
    case "multiplier":
    case "flat":
      stat = node.effect.stat;
      break;
    case "startingGold":
      stat = "gold";
      break;
    case "autoClicker":
      stat = "click";
      break;
    case "bossTimer":
      stat = "dps";
      break;
  }

  const index = priorities.indexOf(stat);
  return (index === -1 ? priorities.length : index) * 1000 + node.cost;
}

/** Gibt verfügbare Mana/Erinnerungs/Grimoire-Knoten nach Priorität aus. */
function spendTreeCurrency(state: GameState, priorities: MultiplierStat[]): void {
  let bought = true;

  while (bought) {
    bought = false;

    const candidates = TREE_NODES.filter((node) =>
      isTreeNodeAvailable(state, node),
    ).sort(
      (a, b) => nodeStrategyScore(a, priorities) - nodeStrategyScore(b, priorities),
    );

    for (const node of candidates) {
      if (buyTreeNode(state, node.id)) {
        bought = true;
        break;
      }
    }
  }
}

/** Bewertet ein Artefakt nach Priorität. */
function artifactScore(
  definition: ArtifactDefinition,
  priorities: MultiplierStat[],
): number {
  return definition.effects.reduce((sum, effect) => {
    const stat: MultiplierStat = effect.stat === "cps" ? "click" : effect.stat;
    const index = priorities.indexOf(stat);
    const weight = index === -1 ? 0.5 : priorities.length - index;
    return sum + effect.value * weight;
  }, 0);
}

/** Rüstet die besten Artefakte laut Priorität aus. */
function equipBestArtifacts(state: GameState, priorities: MultiplierStat[]): void {
  for (const instance of state.artifacts) {
    if (instance.equipped) unequipArtifact(state, instance.id);
  }

  const ranked = state.artifacts
    .map((instance) => {
      const definition = ARTIFACTS.find((d) => d.id === instance.id);
      return {
        instance,
        score: definition ? artifactScore(definition, priorities) : 0,
      };
    })
    .sort((a, b) => b.score - a.score);

  for (const entry of ranked.slice(0, state.artifactSlots)) {
    equipArtifact(state, entry.instance.id);
  }
}

/** Zieht Artefakte mit vorhandenen Splittern und rüstet danach optimal aus. */
function pullAndEquipArtifacts(
  state: GameState,
  priorities: MultiplierStat[],
): number {
  const pulls = Math.min(10, Math.floor(state.shards / ARTIFACT_PULL_COST));
  let pulled = 0;

  if (pulls > 0) {
    pulled = pullArtifacts(state, pulls)?.length ?? 0;
  }

  equipBestArtifacts(state, priorities);
  return pulled;
}

/** Gibt Karten-Fragmente im Stadt-Tree aus (Knoten zuerst, dann Upgrades). */
function spendCityCurrency(state: GameState, priorities: MultiplierStat[]): void {
  for (let guard = 0; guard < 100; guard++) {
    const nextNode = CITY_TREE.filter((node) =>
      isCityTreeNodeAvailable(state, node.id),
    ).sort((a, b) => a.cost - b.cost)[0];

    if (nextNode && buyCityTreeNode(state, nextNode.id)) continue;

    const nextUpgrade = CITY_UPGRADES.filter(
      (upgrade) =>
        isCityUpgradeAvailable(state, upgrade.id) &&
        cityUpgradeLevel(state, upgrade.id) < upgrade.maxLevel,
    ).sort(
      (a, b) =>
        cityUpgradeCost(a, cityUpgradeLevel(state, a.id)) -
        cityUpgradeCost(b, cityUpgradeLevel(state, b.id)),
    )[0];

    if (nextUpgrade && buyCityUpgrade(state, nextUpgrade.id)) continue;

    return;
  }
}

/** Helden verwalten: Tickets, Rekrutierung und beste Ausrüstung. */
function manageHeroes(state: GameState): void {
  // Grimoire nur für Tickets ausgeben, wenn der L3-Tree gerade nichts Brauchbares hat.
  const l3Affordable = TREE_NODES.some(
    (node) =>
      node.layer === "l3" &&
      isTreeNodeAvailable(state, node) &&
      state.grimoire >= node.cost,
  );
  if (!l3Affordable) buyHeroTicket(state);

  // Stärksten noch nicht besessenen Helden rekrutieren, solange es bezahlbar ist.
  const next = state.heroes
    .filter((hero) => {
      const definition = HERO_DEFINITIONS.find((d) => d.id === hero.id);
      return !hero.owned && definition !== undefined && !definition.questOnly;
    })
    .sort((a, b) => heroPower(b.id) - heroPower(a.id))[0];

  if (next) {
    const definition = HERO_DEFINITIONS.find((d) => d.id === next.id);
    if (
      definition &&
      state.tickets >= heroTicketCost(next.id) &&
      state.gold >= definition.cost
    ) {
      recruitHero(state, next.id);
    }
  }

  // Ausrüstung: immer die drei stärksten besessenen Helden.
  for (const candidate of state.heroes
    .filter((hero) => hero.owned && !hero.equipped)
    .sort((a, b) => heroPower(b.id) - heroPower(a.id))) {
    if (state.heroes.filter((hero) => hero.equipped).length < MAX_EQUIPPED_HEROES) {
      equipHero(state, candidate.id);
      continue;
    }

    const weakest = state.heroes
      .filter((hero) => hero.equipped)
      .sort((a, b) => heroPower(a.id) - heroPower(b.id))[0];
    if (weakest && heroPower(candidate.id) > heroPower(weakest.id)) {
      unequipHero(state, weakest.id);
      equipHero(state, candidate.id);
    }
  }
}

/** Alle möglichen Fähigkeiten wirken lassen; zählt die Casts. */
function castAllAbilities(state: GameState): number {
  let casts = 0;

  for (const hero of state.heroes) {
    if (!hero.equipped) continue;

    const definition = HERO_DEFINITIONS.find((d) => d.id === hero.id);
    if (!definition) continue;

    for (const ability of definition.abilities) {
      if (castAbility(state, ability.id)) casts += 1;
    }
  }

  return casts;
}

interface SimResult {
  strategy: Strategy;
  bestZone: number;
  prestiges: number;
  manaTotal: number;
  memoryTotal: number;
  grimoireTotal: number;
  legacyTotal: number;
  gloryTotal: number;
  mythTotal: number;
  artifactsPulled: number;
  heroCasts: number;
  heroesOwned: number;
  citiesTraveled: number;
  maxTree: { l1: number; l2: number; l3: number; l4: number; l5: number; l6: number };
}

/** Gibt Traumstaub in Offline-Upgrades aus, sobald möglich. */
function spendDreamDust(state: GameState): void {
  let bought = true;
  let guard = 0;
  while (bought && guard++ < 100) {
    bought = false;
    for (const upgrade of OFFLINE_UPGRADES) {
      if (buyOfflineUpgrade(state, upgrade.id)) {
        bought = true;
        break;
      }
    }
  }
}

function simulate(strategy: Strategy): SimResult {
  (Math as { random: () => number }).random = mulberry32(SEED);

  const state = createInitialState();
  state.bossAutoRetry = true; // aktiver Spieler versucht Bosse erneut

  const maxTree = { l1: 0, l2: 0, l3: 0, l4: 0, l5: 0, l6: 0 };

  let clickAccumulator = 0;
  let buyTimer = 0;
  let lastZone = state.zone;
  let lastZoneChange = 0;
  let lastSnapshot = 0;
  let bestZoneEver = state.zone;
  let afkRemaining = AFK_SECONDS;
  let nextAfkAt = AFK_INTERVAL;
  let lastLegacyT = -1e18;
  let lastGloryT = -1e18;
  let lastMythT = -1e18;

  let manaTotal = 0;
  let memoryTotal = 0;
  let grimoireTotal = 0;
  let legacyTotal = 0;
  let gloryTotal = 0;
  let mythTotal = 0;
  let artifactsPulled = 0;
  let heroCasts = 0;
  let citiesTraveled = 0;

  for (let t = 0; t <= TOTAL_SECONDS; t += DT) {
    // AFK-Phase: Abwesenheit mit dem echten Offline-System nachspielen
    if (afkRemaining > 0 && t >= nextAfkAt) {
      const chunk = Math.min(AFK_CHUNK_SECONDS, afkRemaining);
      runOfflineSession(state, chunk);
      afkRemaining -= chunk;
      nextAfkAt += AFK_INTERVAL;
      spendDreamDust(state);
      lastZone = state.zone;
      lastZoneChange = t;
      bestZoneEver = Math.max(bestZoneEver, state.maxZone);
    }

    tickCombat(state, DT);
    tickHeroes(state, DT);
    runAutoClicker(state, DT);
    damageTarget(state, totalDps(state) * DT);

    clickAccumulator += CLICKS_PER_SECOND * DT;
    while (clickAccumulator >= 1) {
      clickAccumulator -= 1;
      damageTarget(state, rollClickDamage(state).amount);
    }

    if (state.zone !== lastZone) {
      lastZone = state.zone;
      lastZoneChange = t;
      bestZoneEver = Math.max(bestZoneEver, state.zone);
    }

    buyTimer += DT;
    if (buyTimer >= 0.5) {
      buyTimer = 0;
      const stuck = t - lastZoneChange > 60;
      const priorities = priorityFor(strategy, state, stuck);

      spendGold(state);
      spendDreamDust(state);
      artifactsPulled += pullAndEquipArtifacts(state, priorities);
      manageHeroes(state);
      heroCasts += castAllAbilities(state);

      // Stadt-Reise, sobald die Wand erreicht ist
      if (canTravelToNextCity(state) && (stuck || state.maxZone >= 230)) {
        travelToNextCity(state);
        citiesTraveled += 1;
        spendCityCurrency(state, priorities);
      }
    }

    // L4/L5/L6 wie ein Spieler am Ende einer langen Runde: nur claimen, wenn
    // der Fortschritt hängt und seit dem letzten Claim genug Zeit vergangen ist.
    const stuckNow = t - lastZoneChange > STUCK_SECONDS;
    if (stuckNow && canClaimMyth(state) && t - lastMythT >= 6 * 3600) {
      mythTotal += mythGain(state);
      claimMyth(state);
      lastMythT = t;
      spendTreeCurrency(state, priorityFor(strategy, state, false));
      lastZoneChange = t;
      lastZone = state.zone;
    } else if (stuckNow && canClaimGlory(state) && gloryGain(state) >= 3 && t - lastGloryT >= 6 * 3600) {
      gloryTotal += gloryGain(state);
      claimGlory(state);
      lastGloryT = t;
      spendTreeCurrency(state, priorityFor(strategy, state, false));
      lastZoneChange = t;
      lastZone = state.zone;
    } else if (stuckNow && canClaimLegacy(state) && legacyGain(state) >= 5 && t - lastLegacyT >= 3 * 3600) {
      legacyTotal += legacyGain(state);
      claimLegacy(state);
      lastLegacyT = t;
      spendTreeCurrency(state, priorityFor(strategy, state, false));
      lastZoneChange = t;
      lastZone = state.zone;
    }

    // Hängt der Fortschritt, wird wiedergeboren (wenn möglich).
    if (t - lastZoneChange > STUCK_SECONDS && canPrestige(state)) {
      manaTotal += manaGain(state);
      prestige(state);
      spendTreeCurrency(state, priorityFor(strategy, state, false));
      lastZoneChange = t;
      lastZone = state.zone;
    }

    if (canAscend(state)) {
      memoryTotal += memoryGain(state);
      ascend(state);
      spendTreeCurrency(state, priorityFor(strategy, state, false));
    }

    if (canTranscend(state)) {
      grimoireTotal += grimoireGain(state);
      transcend(state);
      spendTreeCurrency(state, priorityFor(strategy, state, false));
    }

    maxTree.l1 = Math.max(maxTree.l1, state.trees.l1.length);
    maxTree.l2 = Math.max(maxTree.l2, state.trees.l2.length);
    maxTree.l3 = Math.max(maxTree.l3, state.trees.l3.length);
    maxTree.l4 = Math.max(maxTree.l4, state.trees.l4.length);
    maxTree.l5 = Math.max(maxTree.l5, state.trees.l5.length);
    maxTree.l6 = Math.max(maxTree.l6, state.trees.l6.length);

    if (t - lastSnapshot >= SNAPSHOT_INTERVAL) {
      lastSnapshot = t;
      console.log(
        `[${STRATEGY_LABELS[strategy]}] ${t / 3600} h: Zone ${state.zone} (beste ${bestZoneEver}) · DPS ${fmt(totalDps(state))} · Prestiges ${state.prestigeCount}`,
      );
    }
  }

  return {
    strategy,
    bestZone: bestZoneEver,
    prestiges: state.prestigeCount,
    manaTotal,
    memoryTotal,
    grimoireTotal,
    legacyTotal,
    gloryTotal,
    mythTotal,
    artifactsPulled,
    heroCasts,
    heroesOwned: state.heroes.filter((hero) => hero.owned).length,
    citiesTraveled,
    maxTree,
  };
}

// ---------- Ausführung ----------

const results = (["mana", "gold", "damage", "adaptive"] as Strategy[]).map(simulate);

console.log(
  `\n=== Vergleich nach ${HOURS} h aktiv${AFK_HOURS > 0 ? ` + ${AFK_HOURS} h AFK` : ""} ===`,
);
for (const r of results) {
  console.log(
    `${STRATEGY_LABELS[r.strategy].padEnd(11)} · Beste Zone ${String(r.bestZone).padStart(4)}` +
      ` · Prestiges ${String(r.prestiges).padStart(3)}` +
      ` · Mana ges. ${fmt(r.manaTotal).padStart(8)}` +
      ` · Erin. ${fmt(r.memoryTotal).padStart(8)}` +
      ` · Grim. ${fmt(r.grimoireTotal).padStart(6)}` +
      ` · Verm./Ruhm/Myth. ${fmt(r.legacyTotal)}/${fmt(r.gloryTotal)}/${fmt(r.mythTotal)}` +
      ` · Artefakte ${String(r.artifactsPulled).padStart(4)}` +
      ` · Helden-Casts ${String(r.heroCasts).padStart(4)}` +
      ` · Helden ${r.heroesOwned}` +
      ` · Städte ${r.citiesTraveled}` +
      ` · Tree max ${r.maxTree.l1}/${r.maxTree.l2}/${r.maxTree.l3}/${r.maxTree.l4}/${r.maxTree.l5}/${r.maxTree.l6}`,
  );
}
