import type { NumberFormat } from "./format";

export type AdventurerKind = "dps" | "click";

export interface Adventurer {
  id: string;
  name: string;
  level: number;
  kind: AdventurerKind;
  costBase: number;
  valuePerLevel: number;
}

export interface Monster {
  name: string;
  maxHp: number;
  hp: number;
}

export type AutoProgressMode = "advance" | "repeat";

export interface BossState {
  monster: Monster;
  timeLeft: number;
}

export type ArtifactRarity =
  | "common"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "mysterious";

export interface ArtifactInstance {
  id: string;
  copies: number;
  fusions: number;
  equipped: boolean;
}

export interface PityState {
  legendary: number;
  mythic: number;
}

export interface ActiveExpedition {
  id: string;
  startedAt: number;
  endsAt: number;
}

export interface RaidState {
  boss: Monster | null;
  timeLeft: number;
  /** Zeitstempel, ab dem der nächste Raid erlaubt ist. */
  cooldownUntil: number;
  /** Basis-HP des laufenden Raid-Bosses (für Belohnungen). */
  baseHp: number;
  /** Drop-Faktor der gewählten Schwierigkeit. */
  rewardMultiplier: number;
}

export interface GameStats {
  playtimeSeconds: number;
  monstersKilled: number;
  bossesKilled: number;
  raidsWon: number;
  expeditionsCompleted: number;
  artifactsFound: number;
  /** Lebenslang gesammelter Traumstaub (vor Ausgaben). */
  dreamDustEarned: number;
  /** Anzahl erlebter Offline-Sessions (Rückkehr nach mind. 1 min). */
  offlineSessions: number;
  /** Höchste je erreichte Zone (übersteht Prestige- und Stadt-Resets). */
  highestZone: number;
  /** Aktuelle Tages-Serie (aufeinanderfolgende Kalendertage mit Abholung). */
  dailyStreak: number;
  /** Datum (JJJJ-MM-TT) der letzten Tagesbelohnung, "" = noch nie. */
  lastDailyDate: string;
  /** Anzahl abgeholtet Tagesbelohnungen insgesamt. */
  dailyClaimedTotal: number;
  /** Einzigartige Kalendertage (JJJJ-MM-TT) mit Anmeldung/Start – fürs Profil. */
  loginDays: string[];
}

export type BuffStat = "dps" | "click" | "gold";

export interface ActiveBuff {
  stat: BuffStat;
  multiplier: number;
  remaining: number;
}

export interface Hero {
  id: string;
  owned: boolean;
  equipped: boolean;
}

export interface HeroState {
  mp: number;
  /** Verbleibende Cooldowns je Fähigkeits-ID (Sekunden). */
  cooldowns: Record<string, number>;
  buffs: ActiveBuff[];
}

export type MultiplierStat = "dps" | "click" | "gold" | "mana";

export type UpgradeEffect =
  | { type: "multiplier"; stat: MultiplierStat; multiplier: number }
  | { type: "autoClicker"; cps: number };

export type UpgradeRequirement =
  | { type: "always" }
  | { type: "adventurerLevel"; adventurerId: string; level: number }
  | { type: "zone"; zone: number };

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  effect: UpgradeEffect;
  requires: UpgradeRequirement;
  purchased: boolean;
}

export type TreeEffect =
  | { type: "multiplier"; stat: MultiplierStat; multiplier: number }
  | { type: "flat"; stat: MultiplierStat; amount: number }
  | { type: "startingGold"; amount: number }
  | { type: "bossTimer"; seconds: number }
  | { type: "autoClicker"; cps: number }
  | { type: "artifactSlot"; amount: number }
  | { type: "startingZone"; zones: number };

export type TreeLayer = "l1" | "l2" | "l3" | "l4" | "l5" | "l6";

export interface TreeNode {
  id: string;
  name: string;
  description: string;
  cost: number;
  requires: string[];
  effect: TreeEffect;
  /** Zu welchem Prestige-Layer der Knoten gehört. */
  layer: TreeLayer;
  /** Erst ab dieser Stadt (cityIndex) kaufbar. */
  minCity?: number;
}

export interface GameState {
  gold: number;
  /** Sehr seltene Währung aus Gegner-Drops (hohe Zonen). */
  shards: number;
  /** Rekrutierungs-Tickets für Helden. */
  tickets: number;
  /** Seit dem letzten Prestige verdientes Gold (Basis für Mana). */
  goldEarned: number;
  /** Gold über alle Prestiges hinweg (Statistik). */
  lifetimeGold: number;
  mana: number;
  memories: number;
  grimoire: number;
  /** L4-Währung (Vermächtnis). */
  legacy: number;
  /** L5-Währung (Ruhm) und L6-Währung (Mythos). */
  glory: number;
  myth: number;
  /** Seit dem letzten Aufstieg verdientes Mana (Basis für Erinnerungen). */
  manaEarned: number;
  /** Seit der letzten Transzendenz verdiente Erinnerungen (Basis für Grimoire). */
  memoriesEarned: number;
  /** Seit dem letzten Vermächtnis verdientes Grimoire (Basis für L4). */
  grimoireEarned: number;
  /** Seit dem letzten Ruhm-Reset verdientes Vermächtnis (Basis für L5). */
  legacyEarned: number;
  /** Seit dem letzten Mythos-Reset verdienter Ruhm (Basis für L6). */
  gloryEarned: number;
  prestigeCount: number;

  zone: number;
  maxZone: number;
  monstersInZone: number;
  monster: Monster;
  boss: BossState | null;
  bossCooldown: number;
  autoProgress: AutoProgressMode;
  bossAutoRetry: boolean;

  volumes: { music: number; sfx: number };
  /** Anzeige-Format für große Zahlen. */
  numberFormat: NumberFormat;
  /** Dev-Tools eingeblendet? (per Code freischaltbar) */
  devTools: boolean;
  /** Aktive Farbpalette (siehe data/themes.ts). */
  themeColor: string;
  /** Aktiver Struktur-Stil (siehe data/themes.ts). */
  themeStyle: string;
  /** Aktive Schriftart (siehe data/themes.ts). */
  themeFont: string;
  /** Eigene Akzentfarbe (Farbrad), wenn themeColor = "custom". */
  customHue: number;
  /** Aktives Kampfbereich-Design (unabhängig vom UI-Design). */
  battleTheme: string;
  /** Eigene Kampfbereich-Farbe (Hue), wenn battleTheme = "custom". */
  battleHue: number;
  /** Aktives Gesamt-Design (überschreibt alle Einzeloptionen) oder null. */
  overallTheme: string | null;

  /** Visuelle Effekte an/aus. */
  effects: { screenShake: boolean; crit: boolean };
  /** Klick-Rest für den Auto-Clicker. */
  clickAccumulator: number;
  /** Bereits angezeigte Tutorials (IDs). */
  seenTutorials: string[];

  adventurers: Adventurer[];
  upgrades: Upgrade[];
  trees: Record<TreeLayer, string[]>;

  artifacts: ArtifactInstance[];
  artifactSlots: number;
  pity: PityState;
  lastDrop: string | null;

  /** Crafting-Materialien (ID → Anzahl). */
  materials: Record<string, number>;
  /** Gilden-Expeditionen (laufen in Echtzeit, auch offline). */
  expeditions: { active: ActiveExpedition[]; slots: number };
  /** Boss-Raid (schwerer Boss mit eigenem Timer und Abklingzeit). */
  raid: RaidState;
  /** Aktive Helden (rekrutierbar, max. 3 ausgerüstet). */
  heroes: Hero[];
  heroState: HeroState;
  /** Laufende Spielstatistiken. */
  stats: GameStats;
  /** Freigeschaltete Errungenschaften (IDs). */
  unlockedAchievements: string[];
  /** Zeitpunkt des letzten Speicherns (für Offline-Fortschritt). */
  lastSeenAt: number;
  /** AFK-Währung aus Offline-Zeit und ihre Upgrade-Level. */
  dreamDust: number;
  offlineUpgrades: Record<string, number>;
  /** Gewählter Profil-Titel (Anzeige-Text, "" = kein Titel). */
  profileTitle: string;
  /** Lieblingsheld für das Profil (Hero-ID, "" = keiner). */
  favoriteHeroId: string;

  /** Stadt-Layer (harter Reset). */
  cityIndex: number;
  mapFragments: number;
  cityTree: string[];
  cityUpgrades: Record<string, number>;
}
