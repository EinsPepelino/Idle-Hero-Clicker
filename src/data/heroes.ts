import type { ArtifactRarity, BuffStat, MultiplierStat } from "../core/state";

/** MP-Grundwerte der Heldengruppe. */
export const HERO_MP_MAX_BASE = 100;
export const HERO_MP_MAX_PER_HERO = 50;
export const HERO_MP_REGEN = 5; // MP pro Sekunde

/** Wie viele Helden gleichzeitig ausgerüstet sein können. */
export const MAX_EQUIPPED_HEROES = 3;

export type AbilityEffect =
  | { type: "damage"; dpsSeconds: number }
  | { type: "buff"; stat: BuffStat; multiplier: number; durationSeconds: number }
  | { type: "mpRestore"; amount: number }
  | { type: "resetCooldowns" };

export interface HeroAbilityDefinition {
  id: string;
  name: string;
  description: string;
  mpCost: number;
  cooldownSeconds: number;
  effect: AbilityEffect;
}

export interface HeroSynergy {
  /** Held, der ebenfalls ausgerüstet sein muss. */
  withHeroId: string;
  stat: MultiplierStat;
  multiplier: number;
}

export interface HeroDefinition {
  id: string;
  name: string;
  title: string;
  sprite: string;
  cost: number;
  /** Dauerhafter Buff, solange der Held ausgerüstet ist. */
  passive: { stat: MultiplierStat; multiplier: number };
  /** Zusätzliche passive Buffs (nur besondere Helden). */
  bonusPassives?: { stat: MultiplierStat; multiplier: number }[];
  /** Zusätzliche Boni, wenn bestimmte andere Helden ausgerüstet sind. */
  synergies?: HeroSynergy[];
  /** true = nicht rekrutierbar/ziehbar – nur per Quest erhältlich. */
  questOnly?: boolean;
  /** Anzeigetext für die Quest-Voraussetzung. */
  questHint?: string;
  abilities: HeroAbilityDefinition[];
}

export const HERO_DEFINITIONS: HeroDefinition[] = [
  {
    id: "starmage",
    name: "Sternenmagierin",
    title: "Meisterin der Sterne",
    sprite: "🌟",
    cost: 5000,
    passive: { stat: "mana", multiplier: 1.15 },
    abilities: [
      {
        id: "starfall",
        name: "Sternenregen",
        description: "Verursacht Schaden in Höhe von 10 s DPS.",
        mpCost: 30,
        cooldownSeconds: 10,
        effect: { type: "damage", dpsSeconds: 10 },
      },
      {
        id: "arcane-insight",
        name: "Arkane Erkenntnis",
        description: "DPS ×2 für 15 s.",
        mpCost: 40,
        cooldownSeconds: 30,
        effect: { type: "buff", stat: "dps", multiplier: 2, durationSeconds: 15 },
      },
    ],
  },
  {
    id: "shieldwarden",
    name: "Schildwächter",
    title: "Bollwerk der Gilde",
    sprite: "🛡️",
    cost: 10000,
    passive: { stat: "click", multiplier: 1.5 },
    abilities: [
      {
        id: "shield-bash",
        name: "Schildstoß",
        description: "Verursacht Schaden in Höhe von 6 s DPS.",
        mpCost: 20,
        cooldownSeconds: 8,
        effect: { type: "damage", dpsSeconds: 6 },
      },
      {
        id: "iron-wall",
        name: "Eiserne Mauer",
        description: "Klick-Schaden ×3 für 15 s.",
        mpCost: 35,
        cooldownSeconds: 25,
        effect: { type: "buff", stat: "click", multiplier: 3, durationSeconds: 15 },
      },
    ],
  },
  {
    id: "guildbard",
    name: "Gildenbarde",
    title: "Stimme des Reichtums",
    sprite: "🎻",
    cost: 25000,
    passive: { stat: "gold", multiplier: 1.15 },
    abilities: [
      {
        id: "wealth-hymn",
        name: "Hymne des Reichtums",
        description: "Gold ×2 für 20 s.",
        mpCost: 45,
        cooldownSeconds: 40,
        effect: { type: "buff", stat: "gold", multiplier: 2, durationSeconds: 20 },
      },
      {
        id: "mockery",
        name: "Spottlied",
        description: "Verursacht Schaden in Höhe von 8 s DPS.",
        mpCost: 25,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 8 },
      },
    ],
  },
  {
    id: "healer",
    name: "Heilerin",
    title: "Segen der Erholung",
    sprite: "💚",
    cost: 50000,
    passive: { stat: "dps", multiplier: 1.1 },
    abilities: [
      {
        id: "restore",
        name: "Erholungssegen",
        description: "Stellt sofort 40 MP wieder her.",
        mpCost: 0,
        cooldownSeconds: 20,
        effect: { type: "mpRestore", amount: 40 },
      },
      {
        id: "blessing",
        name: "Gebet der Stärke",
        description: "DPS ×1,5 für 20 s.",
        mpCost: 30,
        cooldownSeconds: 30,
        effect: { type: "buff", stat: "dps", multiplier: 1.5, durationSeconds: 20 },
      },
    ],
  },
  {
    id: "chronomancer",
    name: "Zeitmagierin",
    title: "Hüterin des Augenblicks",
    sprite: "⏳",
    cost: 100000,
    passive: { stat: "dps", multiplier: 1.15 },
    abilities: [
      {
        id: "time-break",
        name: "Zeitbruch",
        description: "Verursacht Schaden in Höhe von 15 s DPS.",
        mpCost: 50,
        cooldownSeconds: 15,
        effect: { type: "damage", dpsSeconds: 15 },
      },
      {
        id: "haste",
        name: "Beschleunigung",
        description: "DPS ×1,5 für 10 s.",
        mpCost: 25,
        cooldownSeconds: 20,
        effect: { type: "buff", stat: "dps", multiplier: 1.5, durationSeconds: 10 },
      },
      {
        id: "time-stop",
        name: "Zeitstillstand",
        description: "Setzt die Cooldowns aller Helden-Fähigkeiten zurück.",
        mpCost: 60,
        cooldownSeconds: 90,
        effect: { type: "resetCooldowns" },
      },
    ],
  },
  {
    id: "berserker",
    name: "Berserker",
    title: "Zorn des Nordens",
    sprite: "🪓",
    cost: 150000,
    passive: { stat: "dps", multiplier: 1.25 },
    synergies: [{ withHeroId: "shieldwarden", stat: "click", multiplier: 1.3 }],
    abilities: [
      {
        id: "bloodlust",
        name: "Blutrausch",
        description: "DPS ×2 für 10 s.",
        mpCost: 35,
        cooldownSeconds: 25,
        effect: { type: "buff", stat: "dps", multiplier: 2, durationSeconds: 10 },
      },
      {
        id: "whirlwind",
        name: "Wirbelwind",
        description: "Verursacht Schaden in Höhe von 12 s DPS.",
        mpCost: 30,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 12 },
      },
    ],
  },
  {
    id: "necromancer",
    name: "Nekromant",
    title: "Flüsterer der Toten",
    sprite: "💀",
    cost: 250000,
    passive: { stat: "gold", multiplier: 1.2 },
    synergies: [{ withHeroId: "healer", stat: "dps", multiplier: 1.2 }],
    abilities: [
      {
        id: "soul-harvest",
        name: "Seelen ernten",
        description: "Gold ×2 für 15 s.",
        mpCost: 40,
        cooldownSeconds: 30,
        effect: { type: "buff", stat: "gold", multiplier: 2, durationSeconds: 15 },
      },
      {
        id: "raise-dead",
        name: "Totenbeschwörung",
        description: "Verursacht Schaden in Höhe von 20 s DPS.",
        mpCost: 45,
        cooldownSeconds: 20,
        effect: { type: "damage", dpsSeconds: 20 },
      },
    ],
  },
  {
    id: "icewitch",
    name: "Eishexe",
    title: "Atem des Winters",
    sprite: "❄️",
    cost: 400000,
    passive: { stat: "mana", multiplier: 1.1 },
    synergies: [{ withHeroId: "chronomancer", stat: "mana", multiplier: 1.25 }],
    abilities: [
      {
        id: "ice-nova",
        name: "Eisnova",
        description: "Verursacht Schaden in Höhe von 10 s DPS.",
        mpCost: 25,
        cooldownSeconds: 10,
        effect: { type: "damage", dpsSeconds: 10 },
      },
      {
        id: "frost-focus",
        name: "Frostiger Fokus",
        description: "DPS ×1,75 für 15 s.",
        mpCost: 35,
        cooldownSeconds: 25,
        effect: { type: "buff", stat: "dps", multiplier: 1.75, durationSeconds: 15 },
      },
    ],
  },
  {
    id: "alchemist",
    name: "Alchimist",
    title: "Brauer der Wunder",
    sprite: "⚗️",
    cost: 700000,
    passive: { stat: "dps", multiplier: 1.1 },
    abilities: [
      {
        id: "strength-brew",
        name: "Trank der Stärke",
        description: "DPS ×1,5 für 12 s.",
        mpCost: 20,
        cooldownSeconds: 18,
        effect: { type: "buff", stat: "dps", multiplier: 1.5, durationSeconds: 12 },
      },
      {
        id: "gold-brew",
        name: "Goldtrank",
        description: "Gold ×1,5 für 12 s.",
        mpCost: 20,
        cooldownSeconds: 18,
        effect: { type: "buff", stat: "gold", multiplier: 1.5, durationSeconds: 12 },
      },
      {
        id: "elixir",
        name: "Elixier",
        description: "Stellt 30 MP wieder her.",
        mpCost: 0,
        cooldownSeconds: 20,
        effect: { type: "mpRestore", amount: 30 },
      },
    ],
  },
  {
    id: "bannerbearer",
    name: "Bannerträger",
    title: "Rufer der Schlacht",
    sprite: "🚩",
    cost: 1200000,
    passive: { stat: "gold", multiplier: 1.1 },
    synergies: [{ withHeroId: "berserker", stat: "dps", multiplier: 1.2 }],
    abilities: [
      {
        id: "rally",
        name: "Sammelruf",
        description: "Gold ×2 für 10 s.",
        mpCost: 30,
        cooldownSeconds: 25,
        effect: { type: "buff", stat: "gold", multiplier: 2, durationSeconds: 10 },
      },
      {
        id: "war-banner",
        name: "Kriegsbanner",
        description: "DPS ×1,5 für 20 s.",
        mpCost: 30,
        cooldownSeconds: 30,
        effect: { type: "buff", stat: "dps", multiplier: 1.5, durationSeconds: 20 },
      },
    ],
  },
  {
    id: "monk",
    name: "Mönch",
    title: "Stille des Geistes",
    sprite: "🙏",
    cost: 2000000,
    passive: { stat: "click", multiplier: 1.15 },
    abilities: [
      {
        id: "meditation",
        name: "Meditation",
        description: "Stellt 35 MP wieder her.",
        mpCost: 0,
        cooldownSeconds: 15,
        effect: { type: "mpRestore", amount: 35 },
      },
      {
        id: "bell-toll",
        name: "Klang der Glocke",
        description: "Verursacht Schaden in Höhe von 8 s DPS.",
        mpCost: 20,
        cooldownSeconds: 8,
        effect: { type: "damage", dpsSeconds: 8 },
      },
    ],
  },
  {
    id: "demonhunter",
    name: "Dämonenjägerin",
    title: "Auge im Dunkeln",
    sprite: "🏹",
    cost: 4000000,
    passive: { stat: "dps", multiplier: 1.2 },
    synergies: [{ withHeroId: "necromancer", stat: "gold", multiplier: 1.2 }],
    abilities: [
      {
        id: "silver-shot",
        name: "Silberschuss",
        description: "Verursacht Schaden in Höhe von 18 s DPS.",
        mpCost: 35,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 18 },
      },
      {
        id: "devils-circle",
        name: "Teufelskreis",
        description: "DPS ×2 für 12 s.",
        mpCost: 40,
        cooldownSeconds: 28,
        effect: { type: "buff", stat: "dps", multiplier: 2, durationSeconds: 12 },
      },
    ],
  },
  {
    id: "elfmage",
    name: "Elfenmagierin",
    title: "Sammlerin seltener Zauber",
    sprite: "🧝",
    cost: 0,
    questOnly: true,
    questHint: "Quest · benötigt 100 Grimoire",
    passive: { stat: "mana", multiplier: 1.5 },
    bonusPassives: [
      { stat: "dps", multiplier: 1.5 },
      { stat: "gold", multiplier: 1.25 },
    ],
    synergies: [
      { withHeroId: "axethane", stat: "dps", multiplier: 1.5 },
      { withHeroId: "mageling", stat: "mana", multiplier: 1.25 },
    ],
    abilities: [
      {
        id: "elfen-light",
        name: "Elfenlicht",
        description: "DPS ×2 für 15 s.",
        mpCost: 40,
        cooldownSeconds: 25,
        effect: { type: "buff", stat: "dps", multiplier: 2, durationSeconds: 15 },
      },
      {
        id: "stardust",
        name: "Sternenstaub",
        description: "Verursacht Schaden in Höhe von 20 s DPS.",
        mpCost: 35,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 20 },
      },
      {
        id: "moon-blessing",
        name: "Mondsegen",
        description: "Stellt 50 MP wieder her.",
        mpCost: 0,
        cooldownSeconds: 20,
        effect: { type: "mpRestore", amount: 50 },
      },
    ],
  },
  {
    id: "axethane",
    name: "Stark",
    title: "Krieger aus dem Norden",
    sprite: "🪓",
    cost: 0,
    questOnly: true,
    questHint: "Quest",
    passive: { stat: "click", multiplier: 2 },
    bonusPassives: [
      { stat: "dps", multiplier: 1.5 },
      { stat: "click", multiplier: 1.5 },
    ],
    synergies: [
      { withHeroId: "elfmage", stat: "click", multiplier: 1.5 },
      { withHeroId: "mageling", stat: "gold", multiplier: 1.25 },
    ],
    abilities: [
      {
        id: "axe-throw",
        name: "Axtwurf",
        description: "Verursacht Schaden in Höhe von 25 s DPS.",
        mpCost: 30,
        cooldownSeconds: 10,
        effect: { type: "damage", dpsSeconds: 25 },
      },
      {
        id: "berserk-rage",
        name: "Berserkerwut",
        description: "DPS ×2 für 12 s.",
        mpCost: 35,
        cooldownSeconds: 25,
        effect: { type: "buff", stat: "dps", multiplier: 2, durationSeconds: 12 },
      },
      {
        id: "earthshaker",
        name: "Erderschütterung",
        description: "Klick-Schaden ×3 für 10 s.",
        mpCost: 30,
        cooldownSeconds: 20,
        effect: { type: "buff", stat: "click", multiplier: 3, durationSeconds: 10 },
      },
    ],
  },
  {
    id: "mageling",
    name: "Fern",
    title: "Lehrling der Magieheldin",
    sprite: "🪄",
    cost: 0,
    questOnly: true,
    questHint: "Quest",
    passive: { stat: "dps", multiplier: 1.5 },
    bonusPassives: [
      { stat: "mana", multiplier: 1.25 },
      { stat: "click", multiplier: 1.25 },
    ],
    synergies: [
      { withHeroId: "elfmage", stat: "dps", multiplier: 1.25 },
      { withHeroId: "axethane", stat: "mana", multiplier: 1.25 },
    ],
    abilities: [
      {
        id: "spark-rain",
        name: "Funkenregen",
        description: "Verursacht Schaden in Höhe von 15 s DPS.",
        mpCost: 25,
        cooldownSeconds: 10,
        effect: { type: "damage", dpsSeconds: 15 },
      },
      {
        id: "magic-surge",
        name: "Magieschub",
        description: "DPS ×1,5 für 15 s.",
        mpCost: 25,
        cooldownSeconds: 20,
        effect: { type: "buff", stat: "dps", multiplier: 1.5, durationSeconds: 15 },
      },
      {
        id: "focus",
        name: "Fokus",
        description: "Stellt 40 MP wieder her.",
        mpCost: 0,
        cooldownSeconds: 15,
        effect: { type: "mpRestore", amount: 40 },
      },
    ],
  },
  {
    id: "falconer",
    name: "Falkner",
    title: "Auge des Himmels",
    sprite: "🦅",
    cost: 7500,
    passive: { stat: "dps", multiplier: 1.15 },
    abilities: [
      {
        id: "falcon-dive",
        name: "Jagdsturz",
        description: "Verursacht Schaden in Höhe von 8 s DPS.",
        mpCost: 25,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 8 },
      },
      {
        id: "eagle-eye",
        name: "Adlerauge",
        description: "Klick-Schaden ×2 für 15 s.",
        mpCost: 35,
        cooldownSeconds: 30,
        effect: { type: "buff", stat: "click", multiplier: 2, durationSeconds: 15 },
      },
    ],
  },
  {
    id: "piratequeen",
    name: "Piratenkapitänin",
    title: "Königin der sieben Meere",
    sprite: "🏴‍☠️",
    cost: 35000,
    passive: { stat: "gold", multiplier: 1.2 },
    abilities: [
      {
        id: "boarding-hook",
        name: "Enterhaken",
        description: "Verursacht Schaden in Höhe von 8 s DPS.",
        mpCost: 25,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 8 },
      },
      {
        id: "plunder-call",
        name: "Plünderruf",
        description: "Gold ×2 für 20 s.",
        mpCost: 40,
        cooldownSeconds: 40,
        effect: { type: "buff", stat: "gold", multiplier: 2, durationSeconds: 20 },
      },
    ],
  },
  {
    id: "stormcaller",
    name: "Sturmrufer",
    title: "Stimme des Donners",
    sprite: "⛈️",
    cost: 80000,
    passive: { stat: "click", multiplier: 1.2 },
    synergies: [{ withHeroId: "icewitch", stat: "dps", multiplier: 1.3 }],
    abilities: [
      {
        id: "lightning-strike",
        name: "Blitzschlag",
        description: "Verursacht Schaden in Höhe von 10 s DPS.",
        mpCost: 30,
        cooldownSeconds: 14,
        effect: { type: "damage", dpsSeconds: 10 },
      },
      {
        id: "storm-aura",
        name: "Gewitteraura",
        description: "Klick-Schaden ×2 für 15 s.",
        mpCost: 35,
        cooldownSeconds: 30,
        effect: { type: "buff", stat: "click", multiplier: 2, durationSeconds: 15 },
      },
    ],
  },
  {
    id: "treasurekeeper",
    name: "Schatzmeisterin",
    title: "Hüterin der Gildenkasse",
    sprite: "🪙",
    cost: 300000,
    passive: { stat: "gold", multiplier: 1.25 },
    synergies: [{ withHeroId: "guildbard", stat: "gold", multiplier: 1.3 }],
    abilities: [
      {
        id: "coin-rain",
        name: "Münzregen",
        description: "Verursacht Schaden in Höhe von 9 s DPS.",
        mpCost: 25,
        cooldownSeconds: 12,
        effect: { type: "damage", dpsSeconds: 9 },
      },
      {
        id: "gold-fever",
        name: "Goldrausch",
        description: "Gold ×2,5 für 20 s.",
        mpCost: 45,
        cooldownSeconds: 40,
        effect: { type: "buff", stat: "gold", multiplier: 2.5, durationSeconds: 20 },
      },
    ],
  },
  {
    id: "frostwarden",
    name: "Frostwächterin",
    title: "Wächterin der Gletscher",
    sprite: "🧊",
    cost: 600000,
    passive: { stat: "mana", multiplier: 1.2 },
    abilities: [
      {
        id: "ice-storm",
        name: "Eissturm",
        description: "Verursacht Schaden in Höhe von 12 s DPS.",
        mpCost: 35,
        cooldownSeconds: 16,
        effect: { type: "damage", dpsSeconds: 12 },
      },
      {
        id: "deep-freeze",
        name: "Tiefkühlung",
        description: "DPS ×1,8 für 15 s.",
        mpCost: 40,
        cooldownSeconds: 35,
        effect: { type: "buff", stat: "dps", multiplier: 1.8, durationSeconds: 15 },
      },
    ],
  },
  {
    id: "dragonrider",
    name: "Drachenreiter",
    title: "Reiter des Himmelsfeuers",
    sprite: "🐲",
    cost: 900000,
    passive: { stat: "dps", multiplier: 1.3 },
    synergies: [{ withHeroId: "demonhunter", stat: "dps", multiplier: 1.4 }],
    abilities: [
      {
        id: "dragonfire",
        name: "Drachenfeuer",
        description: "Verursacht Schaden in Höhe von 18 s DPS.",
        mpCost: 45,
        cooldownSeconds: 20,
        effect: { type: "damage", dpsSeconds: 18 },
      },
      {
        id: "sky-storm",
        name: "Reitsturm",
        description: "DPS ×2 für 20 s.",
        mpCost: 50,
        cooldownSeconds: 40,
        effect: { type: "buff", stat: "dps", multiplier: 2, durationSeconds: 20 },
      },
    ],
  },
  {
    id: "sunpriestess",
    name: "Sonnenpriesterin",
    title: "Stimme des Lichts",
    sprite: "☀️",
    cost: 1600000,
    passive: { stat: "mana", multiplier: 1.25 },
    bonusPassives: [{ stat: "gold", multiplier: 1.1 }],
    synergies: [{ withHeroId: "healer", stat: "mana", multiplier: 1.3 }],
    abilities: [
      {
        id: "solar-flood",
        name: "Sonnenflut",
        description: "Verursacht Schaden in Höhe von 15 s DPS.",
        mpCost: 40,
        cooldownSeconds: 18,
        effect: { type: "damage", dpsSeconds: 15 },
      },
      {
        id: "light-blessing",
        name: "Segenslicht",
        description: "Klick-Schaden ×2,5 für 20 s.",
        mpCost: 50,
        cooldownSeconds: 40,
        effect: { type: "buff", stat: "click", multiplier: 2.5, durationSeconds: 20 },
      },
    ],
  },
  {
    id: "voidknight",
    name: "Leerenritter",
    title: "Klinge aus dem Nichts",
    sprite: "🌑",
    cost: 3200000,
    passive: { stat: "click", multiplier: 1.4 },
    synergies: [{ withHeroId: "necromancer", stat: "click", multiplier: 1.4 }],
    abilities: [
      {
        id: "void-strike",
        name: "Leerenschlag",
        description: "Verursacht Schaden in Höhe von 20 s DPS.",
        mpCost: 45,
        cooldownSeconds: 18,
        effect: { type: "damage", dpsSeconds: 20 },
      },
      {
        id: "event-horizon",
        name: "Ereignishorizont",
        description: "DPS ×2,5 für 15 s.",
        mpCost: 50,
        cooldownSeconds: 45,
        effect: { type: "buff", stat: "dps", multiplier: 2.5, durationSeconds: 15 },
      },
      {
        id: "void-reset",
        name: "Leeren-Reflex",
        description: "Setzt alle Abklingzeiten zurück.",
        mpCost: 60,
        cooldownSeconds: 90,
        effect: { type: "resetCooldowns" },
      },
    ],
  },
];

// ---------- Seltenheiten (RNG-Endgame) ----------

/** Seltenheit der Helden – wie bei den Artefakten. */
export const HERO_RARITIES: Record<string, ArtifactRarity> = {
  starmage: "common",
  shieldwarden: "common",
  guildbard: "rare",
  healer: "rare",
  berserker: "rare",
  necromancer: "epic",
  icewitch: "epic",
  bannerbearer: "epic",
  alchemist: "legendary",
  monk: "legendary",
  chronomancer: "mythic",
  demonhunter: "mythic",
  elfmage: "mysterious",
  axethane: "mysterious",
  mageling: "mysterious",
  falconer: "common",
  piratequeen: "rare",
  stormcaller: "rare",
  treasurekeeper: "epic",
  frostwarden: "epic",
  dragonrider: "legendary",
  sunpriestess: "legendary",
  voidknight: "mythic",
};

/** Ticket-Kosten der Rekrutierung je Seltenheit. */
export const HERO_TICKET_COST: Record<ArtifactRarity, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 5,
  mythic: 8,
  mysterious: 12,
};

/** Stärke-Faktor je Seltenheit (bufft passive und aktive Werte). */
export const HERO_RARITY_POWER: Record<ArtifactRarity, number> = {
  common: 1,
  rare: 1.2,
  epic: 1.5,
  legendary: 2,
  mythic: 2.5,
  mysterious: 3,
};

/** Grimoire-Kosten für ein Rekrutierungs-Ticket. */
export const TICKET_GRIMOIRE_COST = 10;

/** Gewichte beim „Zufälliger Held"-Zug. */
export const HERO_PULL_WEIGHTS: Record<ArtifactRarity, number> = {
  common: 60,
  rare: 25,
  epic: 10,
  legendary: 4,
  mythic: 0.9,
  mysterious: 0.1,
};

export function heroRarity(heroId: string): ArtifactRarity {
  return HERO_RARITIES[heroId] ?? "common";
}

export function heroPower(heroId: string): number {
  return HERO_RARITY_POWER[heroRarity(heroId)] ?? 1;
}

export function heroTicketCost(heroId: string): number {
  return HERO_TICKET_COST[heroRarity(heroId)] ?? 1;
}
