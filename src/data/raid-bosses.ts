export interface RaidBossDefinition {
  id: string;
  name: string;
  sprite: string;
  /** Feste Basis-HP – unabhängig von der Zone, damit frühe Bosse machbar bleiben. */
  hp: number;
}

/**
 * Raid-Bosse je Gebiet (Schlüssel = Gebiets-ID aus AREAS).
 * Die HP orientieren sich an den regulären Monstern am Ende des Gebiets,
 * liegen aber deutlich darüber (Raid = Late-Game-Herausforderung).
 */
export const RAID_BOSSES: Record<string, RaidBossDefinition[]> = {
  forest: [
    { id: "elder-forest-spirit", name: "Uralter Waldgeist", sprite: "🌳", hp: 1e6 },
    { id: "thorn-beast", name: "Dornenbestie", sprite: "🦔", hp: 2e6 },
    { id: "wolf-lord", name: "Wolfsfürst", sprite: "🐺", hp: 4e6 },
    { id: "thorn-mother", name: "Dornenmutter", sprite: "🌹", hp: 9e6 },
  ],
  ruins: [
    { id: "bone-emperor", name: "Knochenkaiser", sprite: "👑", hp: 1e11 },
    { id: "soul-collector", name: "Seelensammler", sprite: "👻", hp: 2e11 },
    { id: "crypt-lich", name: "Gruft-Lich", sprite: "🧙‍♂️", hp: 3e11 },
    { id: "soul-archive", name: "Seelenarchiv", sprite: "📚", hp: 7e11 },
  ],
  swamp: [
    { id: "swamp-colossus", name: "Sumpfkoloss", sprite: "🦕", hp: 5e15 },
    { id: "venom-mother", name: "Giftmutter", sprite: "🐍", hp: 1e16 },
    { id: "mist-queen", name: "Nebelkönigin", sprite: "🌫️", hp: 2e16 },
    { id: "bog-eternal", name: "Der Ewige Moorherr", sprite: "🕳️", hp: 4e16 },
  ],
  mountains: [
    { id: "rock-dragon", name: "Felsdrache", sprite: "🐲", hp: 3e20 },
    { id: "glacier-king", name: "Gletscherkönig", sprite: "❄️", hp: 6e20 },
    { id: "peak-giant", name: "Gipfelriese", sprite: "🏔️", hp: 1e21 },
    { id: "storm-herald", name: "Sturmherold", sprite: "⛈️", hp: 2e21 },
  ],
  coast: [
    { id: "deep-kraken", name: "Tiefenkrake", sprite: "🐙", hp: 2e25 },
    { id: "storm-captain", name: "Sturmkapitän", sprite: "🌪️", hp: 5e25 },
    { id: "flying-dutchman", name: "Fliegender Holländer", sprite: "⚓", hp: 8e25 },
    { id: "tide-empress", name: "Gezeitenkaiserin", sprite: "🌊", hp: 1.5e26 },
  ],
  dragonridge: [
    { id: "flame-wyrm", name: "Flammenwyrm", sprite: "🐉", hp: 1e30 },
    { id: "magma-king", name: "Magmakönig", sprite: "🌋", hp: 2e30 },
    { id: "ash-king", name: "Aschekönig", sprite: "🔥", hp: 4e30 },
    { id: "embermother", name: "Glutmutter", sprite: "🌋", hp: 8e30 },
  ],
  shadowland: [
    { id: "shadow-lord", name: "Schattenlord", sprite: "🫥", hp: 8e34 },
    { id: "dream-warden", name: "Traumwächter", sprite: "🌙", hp: 1.5e35 },
    { id: "nightmare", name: "Nachtmahr", sprite: "🐴", hp: 3e35 },
    { id: "void-herald", name: "Herold der Leere", sprite: "🌑", hp: 6e35 },
  ],
  wasteland: [
    { id: "world-dragon", name: "Weltendrache", sprite: "🐉", hp: 1e39 },
    { id: "void-prince", name: "Leerenfürst", sprite: "🕳️", hp: 3e39 },
    { id: "chaos-god", name: "Chaosgott", sprite: "👾", hp: 5e39 },
    { id: "endless-sovereign", name: "Endloser Souverän", sprite: "👑", hp: 9e39 },
  ],
  ashfields: [{ id: "ash-sovereign", name: "Herr der Aschenfelder", sprite: "🌋", hp: 2e40 }],
  crystaldeep: [{ id: "crystal-heart", name: "Herz der Kristalltiefe", sprite: "💎", hp: 1e42 }],
  stormpeaks: [{ id: "tempest-crown", name: "Sturmkrone", sprite: "⛈️", hp: 1e44 }],
  moonruins: [{ id: "moon-sovereign", name: "Mondsouverän", sprite: "🌙", hp: 1e46 }],
  sunkenport: [{ id: "drowned-king", name: "Ertrunkener König", sprite: "⚓", hp: 1e48 }],
  obsidianfort: [{ id: "obsidian-king", name: "Obsidiankönig", sprite: "🖤", hp: 1e50 }],
  voidrift: [{ id: "rift-sovereign", name: "Herr des Risses", sprite: "🕳️", hp: 1e52 }],
  titanrealm: [{ id: "titan-sovereign", name: "Titanensouverän", sprite: "⛰️", hp: 1e54 }],
  starcrown: [{ id: "star-sovereign", name: "Souverän der Sterne", sprite: "⭐", hp: 1e56 }],
  endgate: [{ id: "gate-warden-prime", name: "Erster Torhüter", sprite: "🚪", hp: 1e58 }],
  dawnshards: [{ id: "dawn-sovereign", name: "Souverän der Morgensplitter", sprite: "🌅", hp: 1e60 }],
  infinity: [{ id: "infinity-sovereign", name: "Der Souverän der Unendlichkeit", sprite: "♾️", hp: 1e62 }],
};

export type RaidDifficulty = "normal" | "hard";

export interface RaidDifficultyDefinition {
  id: RaidDifficulty;
  name: string;
  hpMultiplier: number;
  dropMultiplier: number;
}

/** Schwer = 10× HP, aber nur 3× Drops. */
export const RAID_DIFFICULTIES: RaidDifficultyDefinition[] = [
  { id: "normal", name: "Normal", hpMultiplier: 1, dropMultiplier: 1 },
  { id: "hard", name: "Schwer", hpMultiplier: 10, dropMultiplier: 3 },
];
