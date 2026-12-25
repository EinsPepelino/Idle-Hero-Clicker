import type { AdventurerKind } from "../core/state";

export interface AdventurerDefinition {
  id: string;
  name: string;
  kind: AdventurerKind;
  costBase: number;
  valuePerLevel: number;
}

/** Kostenwachstum pro Level. */
export const ADVENTURER_COST_GROWTH = 1.27;

/** Alle X Level steigt der Wert eines Abenteurers sprunghaft. */
export const ADVENTURER_MILESTONE_INTERVAL = 5;
export const ADVENTURER_MILESTONE_MULTIPLIER = 2;

/** Start-Abenteurer. Reihenfolge = Anzeige-Reihenfolge.
 *  `costBase` steigt von Abenteurer zu Abenteurer um ca. ×2,65. */
export const ADVENTURER_DEFINITIONS: AdventurerDefinition[] = [
  {
    id: "swordsman",
    name: "Schwertkämpfer",
    kind: "click",
    costBase: 10,
    valuePerLevel: 1,
  },
  {
    id: "mage",
    name: "Wandernder Magier",
    kind: "dps",
    costBase: 27,
    valuePerLevel: 1.5,
  },
  {
    id: "archer",
    name: "Bogenschützin",
    kind: "dps",
    costBase: 70,
    valuePerLevel: 4,
  },
  {
    id: "knight",
    name: "Ritter",
    kind: "click",
    costBase: 186,
    valuePerLevel: 3,
  },
  {
    id: "cleric",
    name: "Klerikerin",
    kind: "dps",
    costBase: 493,
    valuePerLevel: 15,
  },
  {
    id: "rogue",
    name: "Schurkin",
    kind: "click",
    costBase: 1307,
    valuePerLevel: 12,
  },
  {
    id: "bard",
    name: "Barde",
    kind: "dps",
    costBase: 3463,
    valuePerLevel: 60,
  },
  {
    id: "druid",
    name: "Druidin",
    kind: "dps",
    costBase: 9177,
    valuePerLevel: 250,
  },
  {
    id: "paladin",
    name: "Paladinin",
    kind: "click",
    costBase: 24320,
    valuePerLevel: 200,
  },
  {
    id: "dragonknight",
    name: "Drachenritter",
    kind: "dps",
    costBase: 64447,
    valuePerLevel: 1000,
  },
  {
    id: "archmage",
    name: "Erzmagierin",
    kind: "dps",
    costBase: 170000,
    valuePerLevel: 3000,
  },
  {
    id: "runemaster",
    name: "Runenmeister",
    kind: "click",
    costBase: 450000,
    valuePerLevel: 800,
  },
  {
    id: "bladedancer",
    name: "Klingentänzer",
    kind: "click",
    costBase: 1200000,
    valuePerLevel: 2500,
  },
  {
    id: "archdruid",
    name: "Erzdruidin",
    kind: "dps",
    costBase: 3200000,
    valuePerLevel: 12000,
  },
  {
    id: "dragonpriestess",
    name: "Drachenpriesterin",
    kind: "dps",
    costBase: 8500000,
    valuePerLevel: 16000,
  },
  {
    id: "shadowqueen",
    name: "Schattenfürstin",
    kind: "click",
    costBase: 22500000,
    valuePerLevel: 7000,
  },
  {
    id: "starweaver",
    name: "Sternenweberin",
    kind: "dps",
    costBase: 60000000,
    valuePerLevel: 20000,
  },
  {
    id: "chaosknight",
    name: "Chaosritter",
    kind: "click",
    costBase: 160000000,
    valuePerLevel: 50000,
  },
  {
    id: "worldbreaker",
    name: "Weltenbrecherin",
    kind: "dps",
    costBase: 425000000,
    valuePerLevel: 130000,
  },
  {
    id: "seelenjaegerin",
    name: "Seelenjägerin",
    kind: "click",
    costBase: 1130000000,
    valuePerLevel: 340000,
  },
  {
    id: "schicksalsweberin",
    name: "Schicksalsweberin",
    kind: "dps",
    costBase: 3000000000,
    valuePerLevel: 900000,
  },
  {
    id: "titanenwaechter",
    name: "Titanenwächter",
    kind: "click",
    costBase: 7950000000,
    valuePerLevel: 2300000,
  },
  {
    id: "sturmruferin",
    name: "Sturmruferin",
    kind: "dps",
    costBase: 21000000000,
    valuePerLevel: 2400000,
  },
  {
    id: "runenkaiser",
    name: "Runenkaiser",
    kind: "click",
    costBase: 56000000000,
    valuePerLevel: 6000000,
  },
  {
    id: "zeittaenzerin",
    name: "Zeittänzerin",
    kind: "dps",
    costBase: 150000000000,
    valuePerLevel: 6500000,
  },
  {
    id: "drachenlord",
    name: "Drachenlord",
    kind: "click",
    costBase: 390000000000,
    valuePerLevel: 16000000,
  },
  {
    id: "mondpriesterin",
    name: "Mondpriesterin",
    kind: "dps",
    costBase: 1050000000000,
    valuePerLevel: 17000000,
  },
  {
    id: "schattenkaiser",
    name: "Schattenkaiser",
    kind: "click",
    costBase: 2800000000000,
    valuePerLevel: 43000000,
  },
  {
    id: "sternkoenigin",
    name: "Sternenkönigin",
    kind: "dps",
    costBase: 7300000000000,
    valuePerLevel: 46000000,
  },
  {
    id: "chaosmagier",
    name: "Chaosmagier",
    kind: "click",
    costBase: 19000000000000,
    valuePerLevel: 115000000,
  },
  {
    id: "weltensaengerin",
    name: "Weltensängerin",
    kind: "dps",
    costBase: 51000000000000,
    valuePerLevel: 120000000,
  },
  {
    id: "gipfelstuermer",
    name: "Gipfelstürmer",
    kind: "click",
    costBase: 135000000000000,
    valuePerLevel: 300000000,
  },
  {
    id: "urhexe",
    name: "Urhexe",
    kind: "dps",
    costBase: 360000000000000,
    valuePerLevel: 320000000,
  },
];
