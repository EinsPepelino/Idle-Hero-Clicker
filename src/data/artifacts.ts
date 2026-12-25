import type { ArtifactRarity, MultiplierStat } from "../core/state";

/** Artefakt-Stats: die klassischen Multiplikatoren plus flache CPS. */
export type ArtifactStat = MultiplierStat | "cps";

export interface ArtifactEffect {
  stat: ArtifactStat;
  value: number;
}

export interface ArtifactDefinition {
  id: string;
  name: string;
  rarity: ArtifactRarity;
  /** Ein oder mehrere Buffs (ab Mythisch mindestens 2, Geheimnisvoll 3). */
  effects: ArtifactEffect[];
  sprite: string;
  /** true = nie im RNG-Pool (nur per Crafting). */
  craftOnly?: boolean;
}

/** Gewichte der Raritäten beim Roll (Summe 100). Geheimnisvoll läuft separat. */
export const RARITY_WEIGHTS: { rarity: ArtifactRarity; weight: number }[] = [
  { rarity: "common", weight: 62 },
  { rarity: "rare", weight: 26 },
  { rarity: "epic", weight: 9.5 },
  { rarity: "legendary", weight: 2 },
  { rarity: "mythic", weight: 0.5 },
];

/** Soft-Pity-Segmente (Chance in Prozent). */
export const SOFT_PITY = {
  legendary: [{ start: 50, end: 60, fromChance: 2, toChance: 10 }],
  mythic: [
    { start: 200, end: 240, fromChance: 0.5, toChance: 5 },
    { start: 240, end: 250, fromChance: 5, toChance: 10 },
  ],
};

/** Harte Garantie-Schwellen (Fehlwürfe ohne Drop dieser Rarität). */
export const HARD_PITY = { legendary: 75, mythic: 300 };

/** Splitter-Kosten pro Artefakt-Ziehung. */
export const ARTIFACT_PULL_COST = 1;

/** Chance auf eine geheimnisvolle Ziehung: 1 in X. */
export const MYSTERIOUS_ROLL_ODDS = 2500;

/** Fusion: so viele Kopien werden pro Verschmelzung verbraucht. */
export const FUSION_COPIES = 3;

/** Effekt-Multiplikator pro Fusionsrang. */
export const FUSION_BASE_MULTIPLIER = 2;

/** Goldkosten pro Fusion (Basis je Rarität, verdoppelt sich pro Rang). */
export const FUSION_GOLD_BY_RARITY: Record<ArtifactRarity, number> = {
  common: 100,
  rare: 250,
  epic: 500,
  legendary: 1000,
  mythic: 2500,
  mysterious: 5000,
};

export const FUSION_GOLD_GROWTH = 2;

export const ARTIFACTS: ArtifactDefinition[] = [
  // Gewöhnlich
  { id: "rusty-charm", name: "Rostiger Glücksbringer", rarity: "common", effects: [{ stat: "gold", value: 0.02 }], sprite: "🍀" },
  { id: "old-compass", name: "Alter Kompass", rarity: "common", effects: [{ stat: "gold", value: 0.02 }], sprite: "🧭" },
  { id: "wooden-amulet", name: "Holzamulett", rarity: "common", effects: [{ stat: "dps", value: 0.02 }], sprite: "📿" },
  { id: "worn-glove", name: "Abgenutzter Handschuh", rarity: "common", effects: [{ stat: "click", value: 0.02 }], sprite: "🧤" },
  { id: "small-mana-potion", name: "Kleiner Manatrank", rarity: "common", effects: [{ stat: "mana", value: 0.02 }], sprite: "🧪" },

  // Selten
  { id: "silver-rings", name: "Silberringe", rarity: "rare", effects: [{ stat: "dps", value: 0.04 }], sprite: "💍" },
  { id: "hunting-knife", name: "Jagdmesser", rarity: "rare", effects: [{ stat: "click", value: 0.04 }], sprite: "🔪" },
  { id: "mana-crystal", name: "Manakristall", rarity: "rare", effects: [{ stat: "mana", value: 0.04 }], sprite: "🔷" },
  { id: "coin-pouch", name: "Goldbeutel", rarity: "rare", effects: [{ stat: "gold", value: 0.04 }], sprite: "👝" },

  // Episch
  { id: "flame-chalice", name: "Flammenkelch", rarity: "epic", effects: [{ stat: "dps", value: 0.07 }], sprite: "🏆" },
  { id: "rune-stone", name: "Runenstein", rarity: "epic", effects: [{ stat: "mana", value: 0.07 }], sprite: "🪨" },
  { id: "dragon-claw", name: "Drachenklaue", rarity: "epic", effects: [{ stat: "click", value: 0.07 }], sprite: "🐾" },
  { id: "royal-coin", name: "Königsmünze", rarity: "epic", effects: [{ stat: "gold", value: 0.07 }], sprite: "🪙" },

  // Legendär
  { id: "sun-blade", name: "Sonnenklinge", rarity: "legendary", effects: [{ stat: "dps", value: 0.12 }], sprite: "⚔️" },
  { id: "archmage-staff", name: "Erzmagierstab", rarity: "legendary", effects: [{ stat: "mana", value: 0.12 }], sprite: "🪄" },
  { id: "gold-crown", name: "Goldkrone", rarity: "legendary", effects: [{ stat: "gold", value: 0.12 }], sprite: "👑" },

  // Mythisch (vorerst 3 Gegenstände, je 2 Buffs)
  { id: "star-blade", name: "Sternenklinge", rarity: "mythic", effects: [{ stat: "dps", value: 0.2 }, { stat: "click", value: 0.1 }], sprite: "✨" },
  { id: "flame-grimoire", name: "Flammengrimoire", rarity: "mythic", effects: [{ stat: "mana", value: 0.2 }, { stat: "dps", value: 0.1 }], sprite: "📕" },
  { id: "shadow-cloak", name: "Schattenmantel", rarity: "mythic", effects: [{ stat: "click", value: 0.2 }, { stat: "gold", value: 0.1 }], sprite: "🥷" },
  { id: "storm-gauntlet", name: "Sturmhandschuh", rarity: "mythic", effects: [{ stat: "click", value: 0.2 }, { stat: "cps", value: 1 }], sprite: "🌪️" },

  // Geheimnisvoll (ziehbar – 1 in 2500, je 3 Buffs: 2 etwas schwächer, 1 stärker als Mythisch)
  { id: "star-lance", name: "Sternenspeer", rarity: "mysterious", effects: [{ stat: "dps", value: 0.25 }, { stat: "click", value: 0.18 }, { stat: "gold", value: 0.18 }], sprite: "✦" },
  { id: "kings-jewel", name: "Königsjuwel", rarity: "mysterious", effects: [{ stat: "gold", value: 0.25 }, { stat: "mana", value: 0.18 }, { stat: "dps", value: 0.18 }], sprite: "💎" },
  { id: "mana-fountain", name: "Mana-Brunnen", rarity: "mysterious", effects: [{ stat: "mana", value: 0.25 }, { stat: "gold", value: 0.18 }, { stat: "click", value: 0.18 }], sprite: "⛲" },
  { id: "ghost-gauntlet", name: "Geisterhandschuh", rarity: "mysterious", effects: [{ stat: "click", value: 0.25 }, { stat: "dps", value: 0.18 }, { stat: "mana", value: 0.18 }], sprite: "👻" },

  // Geheimnisvoll (nur per Crafting, nie im RNG-Pool) – bufft alles, am stärksten
  { id: "elfin-staff", name: "Stab der Elfin", rarity: "mysterious", effects: [{ stat: "dps", value: 0.8 }, { stat: "gold", value: 0.6 }, { stat: "mana", value: 0.6 }, { stat: "click", value: 0.6 }, { stat: "cps", value: 5 }], sprite: "🪄", craftOnly: true },

  // ---- Erweiterung: mehr Vielfalt pro Rarität ----

  // Gewöhnlich
  { id: "old-key", name: "Alter Schlüssel", rarity: "common", effects: [{ stat: "gold", value: 0.02 }], sprite: "🗝️" },
  { id: "training-sword", name: "Übungsschwert", rarity: "common", effects: [{ stat: "dps", value: 0.02 }], sprite: "🗡️" },
  { id: "focus-stone", name: "Fokusstein", rarity: "common", effects: [{ stat: "mana", value: 0.02 }], sprite: "🧿" },
  { id: "lucky-penny", name: "Glückspfennig", rarity: "common", effects: [{ stat: "click", value: 0.02 }], sprite: "🪙" },

  // Selten
  { id: "scholar-glasses", name: "Gelehrtenbrille", rarity: "rare", effects: [{ stat: "mana", value: 0.04 }], sprite: "👓" },
  { id: "hunters-bow", name: "Jägerbogen", rarity: "rare", effects: [{ stat: "dps", value: 0.04 }], sprite: "🏹" },

  // Episch
  { id: "storm-feather", name: "Sturmfeder", rarity: "epic", effects: [{ stat: "click", value: 0.07 }], sprite: "🪶" },
  { id: "merchant-scales", name: "Händlerwaage", rarity: "epic", effects: [{ stat: "gold", value: 0.07 }], sprite: "⚖️" },

  // Legendär
  { id: "moon-veil", name: "Mondschleier", rarity: "legendary", effects: [{ stat: "mana", value: 0.12 }], sprite: "🌙" },
  { id: "phoenix-feather", name: "Phönixfeder", rarity: "legendary", effects: [{ stat: "dps", value: 0.12 }], sprite: "🔥" },

  // Mythisch
  { id: "titan-heart", name: "Titanenherz", rarity: "mythic", effects: [{ stat: "dps", value: 0.2 }, { stat: "gold", value: 0.1 }], sprite: "❤️" },
  { id: "chrono-hourglass", name: "Sanduhr der Zeit", rarity: "mythic", effects: [{ stat: "cps", value: 1 }, { stat: "click", value: 0.1 }], sprite: "⏳" },

  // ---- Erweiterung: weitere Fundstücke ----

  // Gewöhnlich
  { id: "cracked-lens", name: "Zerbrochene Linse", rarity: "common", effects: [{ stat: "mana", value: 0.02 }], sprite: "🔍" },
  { id: "iron-nail", name: "Eisennagel", rarity: "common", effects: [{ stat: "click", value: 0.02 }], sprite: "🔩" },

  // Selten
  { id: "wanderers-boots", name: "Wanderstiefel", rarity: "rare", effects: [{ stat: "gold", value: 0.04 }], sprite: "🥾" },
  { id: "owl-feather", name: "Eulenfeder", rarity: "rare", effects: [{ stat: "dps", value: 0.04 }], sprite: "🦉" },

  // Episch
  { id: "crystal-orb", name: "Kristallkugel", rarity: "epic", effects: [{ stat: "mana", value: 0.07 }], sprite: "🔮" },
  { id: "demon-axe", name: "Dämonenaxt", rarity: "epic", effects: [{ stat: "click", value: 0.07 }], sprite: "🪓" },

  // Legendär
  { id: "dragon-eye", name: "Drachenauge", rarity: "legendary", effects: [{ stat: "gold", value: 0.12 }], sprite: "🐉" },
  { id: "void-sphere", name: "Sphäre der Leere", rarity: "legendary", effects: [{ stat: "dps", value: 0.12 }], sprite: "🕳️" },

  // Mythisch (je 2 Buffs, genau ein neuer CPS-Effekt)
  { id: "eternal-flame", name: "Ewige Flamme", rarity: "mythic", effects: [{ stat: "gold", value: 0.2 }, { stat: "dps", value: 0.1 }], sprite: "🕯️" },
  { id: "tideheart", name: "Gezeitenherz", rarity: "mythic", effects: [{ stat: "cps", value: 1 }, { stat: "mana", value: 0.1 }], sprite: "🌊" },

  // ---- Erweiterungspaket: 23 neue Fundstücke ----
  // Gewöhnlich
  { id: "pebble-heart", name: "Kieselherz", rarity: "common", effects: [{ stat: "dps", value: 0.02 }], sprite: "🪨" },
  { id: "feather-token", name: "Federtoken", rarity: "common", effects: [{ stat: "click", value: 0.02 }], sprite: "🍃" },
  { id: "copper-coin", name: "Kupfermünze", rarity: "common", effects: [{ stat: "gold", value: 0.02 }], sprite: "🪙" },
  { id: "acorn-charm", name: "Eichelglück", rarity: "common", effects: [{ stat: "mana", value: 0.02 }], sprite: "🌰" },
  { id: "bone-bead", name: "Knochenperle", rarity: "common", effects: [{ stat: "dps", value: 0.02 }], sprite: "🦴" },
  { id: "river-stone", name: "Flussstein", rarity: "common", effects: [{ stat: "gold", value: 0.02 }], sprite: "💧" },
  { id: "straw-doll", name: "Strohpuppe", rarity: "common", effects: [{ stat: "click", value: 0.02 }], sprite: "🪆" },
  { id: "moss-cap", name: "Mooskappe", rarity: "common", effects: [{ stat: "mana", value: 0.02 }], sprite: "🍄" },

  // Selten
  { id: "gale-charm", name: "Sturmwind-Amulett", rarity: "rare", effects: [{ stat: "dps", value: 0.04 }], sprite: "🌪️" },
  { id: "ember-ring", name: "Glutring", rarity: "rare", effects: [{ stat: "click", value: 0.04 }], sprite: "🔥" },
  { id: "tide-lantern", name: "Gezeitenlaterne", rarity: "rare", effects: [{ stat: "gold", value: 0.04 }], sprite: "🏮" },
  { id: "ice-shard", name: "Eissplitter", rarity: "rare", effects: [{ stat: "mana", value: 0.04 }], sprite: "🧊" },
  { id: "hunters-horn", name: "Jägerhorn", rarity: "rare", effects: [{ stat: "dps", value: 0.04 }], sprite: "📯" },
  { id: "moon-pendant", name: "Mondanhänger", rarity: "rare", effects: [{ stat: "click", value: 0.04 }], sprite: "🌙" },

  // Episch
  { id: "thunder-spear", name: "Donnerspeer", rarity: "epic", effects: [{ stat: "dps", value: 0.07 }], sprite: "🔱" },
  { id: "phoenix-eye", name: "Phönixauge", rarity: "epic", effects: [{ stat: "mana", value: 0.07 }], sprite: "👁️" },
  { id: "golden-goblet", name: "Goldpokal", rarity: "epic", effects: [{ stat: "gold", value: 0.07 }], sprite: "🍷" },
  { id: "frost-blade", name: "Frostklinge", rarity: "epic", effects: [{ stat: "dps", value: 0.07 }], sprite: "❄️" },
  { id: "thorn-crown", name: "Dornenkrone", rarity: "epic", effects: [{ stat: "click", value: 0.07 }], sprite: "🌹" },

  // Legendär
  { id: "dragon-shield", name: "Drachenschild", rarity: "legendary", effects: [{ stat: "dps", value: 0.12 }], sprite: "🛡️" },
  { id: "star-compass", name: "Sternenkompass", rarity: "legendary", effects: [{ stat: "mana", value: 0.12 }], sprite: "🧭" },
  { id: "sun-diadem", name: "Sonnendiadem", rarity: "legendary", effects: [{ stat: "gold", value: 0.12 }], sprite: "☀️" },

  // Mythisch
  { id: "world-chalice", name: "Weltenkelch", rarity: "mythic", effects: [{ stat: "gold", value: 0.2 }, { stat: "click", value: 0.1 }], sprite: "🏺" },
];
