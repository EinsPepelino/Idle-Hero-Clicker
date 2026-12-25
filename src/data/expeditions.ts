export interface ExpeditionReward {
  /** Flaches Gold (Fallback, wenn kein Prozent-Wert gesetzt ist). */
  gold?: number;
  /**
   * Gold als Prozent der aktuellen Goldrate pro Minute
   * (Belohnung = Gold/Min × Prozent × Dauer in Minuten).
   * Steigt mit der Dauer: längere Expeditionen zahlen pro Minute mehr,
   * kurze Expeditionen lohnen sich durch frühere Rückkehr + Upgrades.
   */
  goldPerMinutePercent?: number;
  artifactRolls?: number;
  materials?: Record<string, number>;
}

export interface ExpeditionDefinition {
  id: string;
  name: string;
  description: string;
  durationSeconds: number;
  reward: ExpeditionReward;
  /** Zusätzlicher seltener Material-Drop bei Abholung. */
  bonusMaterial?: { materialId: string; chance: number };
  /** Frühestens ab dieser höchsten erreichten Zone startbar (ungenutzt, DPS-Gates sind Standard). */
  minZone?: number;
  /** Frühestens ab dieser DPS startbar (Schwellen ≈ alle 50 Zonen eine neue Expedition). */
  minDps?: number;
}

export const EXPEDITIONS: ExpeditionDefinition[] = [
  {
    id: "forest-scout",
    name: "Waldpfad erkunden",
    description: "Kurze, sichere Expedition. Gold: 50 % deiner Goldrate pro Minute.",
    durationSeconds: 180,
    reward: { goldPerMinutePercent: 50, materials: { "nature-essence": 2 } },
  },
  {
    id: "ruins-dig",
    name: "Ruinen durchsuchen",
    description: "Lukrativ, aber dauert länger. Gold: 250 % deiner Goldrate pro Minute.",
    durationSeconds: 900,
    minDps: 1e6,
    reward: { goldPerMinutePercent: 250, artifactRolls: 1, materials: { "moon-glass": 2 } },
  },
  {
    id: "coast-watch",
    name: "Küstenwache",
    description: "Ruhiger Posten mit solider Bezahlung. Gold: 300 % deiner Goldrate pro Minute.",
    durationSeconds: 1800,
    minDps: 1e12,
    reward: { goldPerMinutePercent: 300, materials: { "moon-glass": 4 } },
  },
  {
    id: "swamp-hunt",
    name: "Sumpfjagd",
    description: "Gefährlich – gute Beute. Gold: 350 % deiner Goldrate pro Minute.",
    durationSeconds: 2700,
    minDps: 1e19,
    reward: {
      goldPerMinutePercent: 350,
      artifactRolls: 1,
      materials: { "rune-shard": 2, "swamp-essence": 4 },
    },
  },
  {
    id: "coast-caves",
    name: "Küstenhöhlen",
    description: "Halbstündiger Streifzug entlang der Klippen. Gold: 375 % deiner Goldrate pro Minute.",
    durationSeconds: 2700,
    minDps: 1e25,
    reward: {
      goldPerMinutePercent: 375,
      artifactRolls: 1,
      materials: { "moon-glass": 6, "dragon-scale": 4 },
    },
  },
  {
    id: "old-library",
    name: "Alte Bibliothek",
    description: "Verstaubtes Wissen – zwei Artefakt-Würfe. Gold: 400 % deiner Goldrate pro Minute.",
    durationSeconds: 5400,
    minDps: 1e32,
    reward: {
      goldPerMinutePercent: 400,
      artifactRolls: 2,
      materials: { "rune-shard": 4, "moon-glass": 3 },
    },
    bonusMaterial: { materialId: "star-fragment", chance: 0.5 },
  },
  {
    id: "sky-ruins",
    name: "Himmelsruinen",
    description: "Zwei Stunden im Wind über den Gipfeln. Gold: 450 % deiner Goldrate pro Minute.",
    durationSeconds: 7200,
    minDps: 1e38,
    reward: {
      goldPerMinutePercent: 450,
      artifactRolls: 2,
      materials: { "rune-shard": 8, "storm-essence": 8, "dragon-scale": 6 },
    },
    bonusMaterial: { materialId: "star-fragment", chance: 0.35 },
  },
  {
    id: "dragon-hoard",
    name: "Drachenhort",
    description: "Riskant, aber mit dem besten Loot. Gold: 500 % deiner Goldrate pro Minute.",
    durationSeconds: 10800,
    minDps: 1e45,
    reward: {
      goldPerMinutePercent: 500,
      artifactRolls: 3,
      materials: { "ember-essence": 12, "moon-glass": 10, "rune-shard": 10 },
    },
    bonusMaterial: { materialId: "star-fragment", chance: 0.5 },
  },
  {
    id: "deep-abyss",
    name: "Tiefenabgrund",
    description: "Sechs Stunden Abstieg in die Dunkelheit – die Gilde kehrt selten leer zurück. Gold: 600 % deiner Goldrate pro Minute.",
    durationSeconds: 21600,
    minDps: 5e51,
    reward: {
      goldPerMinutePercent: 600,
      artifactRolls: 4,
      materials: { "rift-essence": 15, "moon-glass": 16, "rune-shard": 14, "dragon-scale": 10 },
    },
    bonusMaterial: { materialId: "star-fragment", chance: 0.5 },
  },
  {
    id: "eldoriah",
    name: "Eldoriah",
    description: "Die verborgene Stadt der Elfen – 24 Stunden, fünf Artefakte und ein Elfenstaub. Erfordert 10 Ocd DPS.",
    durationSeconds: 86400,
    minDps: 10e57,
    reward: { artifactRolls: 5, materials: { "elf-dust": 1 } },
  },
];
