import { AREAS } from "./combat";
import { EXPEDITIONS } from "./expeditions";

export interface MonsterDrop {
  materialId: string;
  /** Chance pro Kill (0..1). */
  chance: number;
  /** Menge bei Erfolg (Standard: 1). */
  amount?: { min: number; max: number };
}

/**
 * Allgemeine Drops je Gebiet – gelten für jedes Monster des Gebiets.
 * Schlüssel = Gebiets-ID aus AREAS.
 */
export const REGION_DROPS: Record<string, MonsterDrop[]> = {
  forest: [{ materialId: "nature-essence", chance: 0.5 }],
  ruins: [{ materialId: "ancient-essence", chance: 0.5 }],
  swamp: [{ materialId: "swamp-essence", chance: 0.5 }],
  mountains: [{ materialId: "stone-essence", chance: 0.5 }],
  coast: [{ materialId: "sea-essence", chance: 0.5 }],
  dragonridge: [{ materialId: "ember-essence", chance: 0.5 }],
  shadowland: [{ materialId: "shadow-essence", chance: 0.5 }],
  wasteland: [{ materialId: "void-essence", chance: 0.5 }],
  ashfields: [{ materialId: "ash-essence", chance: 0.5 }],
  crystaldeep: [{ materialId: "crystal-essence", chance: 0.5 }],
  stormpeaks: [{ materialId: "storm-essence", chance: 0.5 }],
  moonruins: [{ materialId: "moon-essence", chance: 0.5 }],
  sunkenport: [{ materialId: "drowned-essence", chance: 0.5 }],
  obsidianfort: [{ materialId: "obsidian-essence", chance: 0.5 }],
  voidrift: [{ materialId: "rift-essence", chance: 0.5 }],
  titanrealm: [{ materialId: "titan-essence", chance: 0.5 }],
  starcrown: [{ materialId: "star-essence", chance: 0.5 }],
  endgate: [{ materialId: "end-essence", chance: 0.5 }],
  dawnshards: [{ materialId: "dawn-essence", chance: 0.5 }],
  infinity: [{ materialId: "infinity-essence", chance: 0.5 }],
};

/**
 * Gegner-spezifische Drops (seltener als die Regions-Essenz).
 * Manche Monster haben mehrere Drops mit unterschiedlichen Chancen.
 */
export const MONSTER_DROPS: Record<string, MonsterDrop[]> = {
  Wolf: [
    { materialId: "wolf-fang", chance: 0.12 },
    { materialId: "wolf-pelt", chance: 0.05 },
  ],
  Werwolf: [{ materialId: "moon-shard", chance: 0.05 }],
  Goblin: [{ materialId: "goblin-coin", chance: 0.1 }],
  "Bär": [{ materialId: "bear-claw", chance: 0.1 }],
  Skelett: [
    { materialId: "bone-dust", chance: 0.1 },
    { materialId: "cursed-bone", chance: 0.04 },
  ],
  Zombie: [{ materialId: "grave-mold", chance: 0.08 }],
  Riesenspinne: [{ materialId: "spider-silk", chance: 0.08 }],
  Golem: [{ materialId: "stone-core", chance: 0.06 }],
  Drache: [{ materialId: "dragon-scale", chance: 0.06 }],
  Waldgeist: [{ materialId: "spirit-wood", chance: 0.15 }],

  // Weitere Gegner-Drops
  "Füchsin": [{ materialId: "fox-tail", chance: 0.1 }],
  Wildschwein: [{ materialId: "boar-tusk", chance: 0.1 }],
  Riesenkäfer: [{ materialId: "beetle-shell", chance: 0.08 }],
  Fledermaus: [{ materialId: "bat-wing", chance: 0.08 }],
  Krokodil: [{ materialId: "croc-tooth", chance: 0.08 }],
  Greif: [{ materialId: "griffin-feather", chance: 0.06 }],
  Frostwolf: [{ materialId: "frost-pelt", chance: 0.06 }],
  Sirene: [{ materialId: "siren-scale", chance: 0.06 }],
  Troll: [{ materialId: "troll-blood", chance: 0.08 }],
  Vampirfürst: [{ materialId: "vampire-dust", chance: 0.12 }],

  // Spezielle Drops der neuen Gebiete (ab Zone 201)
  Aschenwolf: [{ materialId: "bone-dust", chance: 0.08 }],
  Kristallgolem: [{ materialId: "rune-shard", chance: 0.06 }],
  Sturmluchs: [{ materialId: "thunder-feather", chance: 0.08 }],
  Mondwächter: [{ materialId: "moon-shard", chance: 0.06 }],
  Ertrunkener: [{ materialId: "siren-scale", chance: 0.06 }],
  Obsidianwächter: [{ materialId: "shadow-essence", chance: 0.1 }],
  Risswurm: [{ materialId: "void-crystal", chance: 0.08 }],
  Rissläufer: [{ materialId: "void-essence", chance: 0.1 }],
  Titanenjunge: [{ materialId: "titan-core", chance: 0.06 }],
  Bergriese: [{ materialId: "titan-core", chance: 0.04 }],
  Kometenbestie: [{ materialId: "star-fragment", chance: 0.05 }],
  Astraldrache: [{ materialId: "dragon-scale", chance: 0.12, amount: { min: 1, max: 2 } }],
  Torwächter: [{ materialId: "star-fragment", chance: 0.04 }],
  "Erstes Licht": [{ materialId: "moon-shard", chance: 0.1 }],
  "Der Unendliche": [{ materialId: "void-crystal", chance: 0.15, amount: { min: 1, max: 2 } }],
  Sternenmeer: [{ materialId: "star-fragment", chance: 0.08 }],

  // Seltener Elitegegner (1 % im Drachenkamm): 2–5 Phönixasche
  "Phönix": [
    { materialId: "phoenix-ash", chance: 1, amount: { min: 2, max: 5 } },
  ],
};

/** Elfenstaub: extrem seltener Drop von jedem Monster (1 zu 1.000.000). */
export const ELF_DUST_DROP_CHANCE = 1 / 1_000_000;

/** Woher bekommt man ein Material? (für Hover-Tooltips) */
export function materialSources(materialId: string): string {
  const sources: string[] = [];

  for (const [areaId, drops] of Object.entries(REGION_DROPS)) {
    if (!drops.some((drop) => drop.materialId === materialId)) continue;
    const area = AREAS.find((a) => a.id === areaId);
    sources.push(`Gebiet: ${area?.name ?? areaId}`);
  }

  for (const [monster, drops] of Object.entries(MONSTER_DROPS)) {
    if (drops.some((drop) => drop.materialId === materialId)) sources.push(monster);
  }

  for (const expedition of EXPEDITIONS) {
    const fromReward = expedition.reward.materials?.[materialId];
    const fromBonus = expedition.bonusMaterial?.materialId === materialId;
    if (fromReward || fromBonus) {
      sources.push(`Expedition: ${expedition.name}`);
    }
  }

  if (materialId === "elf-dust") sources.push("Jeder Gegner (1 zu 1.000.000)");
  if (materialId === "rune-shard") sources.push("Boss-Raids");

  return sources.length > 0 ? sources.join(" · ") : "Unbekannte Quelle";
}
