import "./styles/main.css";

import {
  NUMBER_AFFIXES,
  formatNumber,
  setNumberFormat,
  type NumberFormat,
} from "./core/format";
import { artifactSlotBonus, autoClickerCps, flatBonus, globalMultiplier } from "./core/multipliers";
import { playSfx, setVolumes, startMusic } from "./core/audio";
import { createStoneTexture } from "./core/stone-texture";
import { createWoodTexture } from "./core/wood-texture";
import { startTick } from "./core/tick";
import type { ArtifactInstance, ArtifactRarity, GameState, TreeLayer } from "./core/state";
import {
  ARTIFACTS,
  ARTIFACT_PULL_COST,
  FUSION_BASE_MULTIPLIER,
  FUSION_COPIES,
  HARD_PITY,
} from "./data/artifacts";
import { AREAS, BOSS_TIMER_SECONDS, MONSTERS_PER_ZONE, RAID_TIMER_SECONDS } from "./data/combat";
import {
  areaForZone,
  changeZone,
  createInitialState,
  damageTarget,
  maybeSpawnBoss,
  spawnMonster,
  tickCombat,
} from "./systems/combat";
import {
  adventurerCostForLevels,
  adventurerMilestoneMultiplier,
  adventurerValue,
  buyAdventurerLevels,
  clickDamage,
  plannedLevels,
  rollClickDamage,
  totalDps,
  type BuyAmount,
} from "./systems/adventurers";
import { MATERIALS, RECIPES } from "./data/crafting";
import {
  ACHIEVEMENT_BONUS_PER_ACHIEVEMENT,
  ACHIEVEMENTS,
  achievementProgress,
  achievementTarget,
  unlockedPlayerTitles,
  type AchievementDefinition,
} from "./data/achievements";
import { checkAchievements } from "./systems/achievements";
import { claimDailyReward, dailyStatus, loginDayCount, recordLoginDay } from "./systems/daily";
import { OFFLINE_UPGRADES, buyOfflineUpgrade, offlineArtifactRolls, offlineCapSeconds, offlineSpeedMultiplier, offlineUpgradeCost, offlineUpgradeLevel, runOfflineSession } from "./systems/offline";
import {
  CITY_LAYOUT,
  CITY_TREE,
  CITY_UPGRADES,
  CITY_UPGRADE_REQUIRES,
  cityName,
  cityRequireZone,
  cityUpgradeCost,
  cityUpgradeLevel,
} from "./data/city";
import { EXPEDITIONS } from "./data/expeditions";
import { materialSources } from "./data/drops";
import { HERO_DEFINITIONS, MAX_EQUIPPED_HEROES, TICKET_GRIMOIRE_COST, heroRarity, heroTicketCost, type HeroDefinition } from "./data/heroes";
import { RAID_BOSSES, type RaidDifficulty } from "./data/raid-bosses";
import { TREE_LAYOUT, TREE_NODES } from "./data/tree";
import {
  canFuse,
  equipArtifact,
  fuseArtifact,
  fusionCost,
  grantArtifact,
  pullArtifacts,
  rollArtifact,
  unequipArtifact,
} from "./systems/artifacts";
import { canCraft, craft } from "./systems/crafting";
import {
  buyCityTreeNode,
  buyCityUpgrade,
  canTravelToNextCity,
  cityFragmentsGain,
  isCityTreeNodeAvailable,
  isCityUpgradeAvailable,
  travelToNextCity,
} from "./systems/city";
import {
  collectExpedition,
  expeditionGoldReward,
  expeditionTimeLeft,
  isExpeditionDone,
  meetsExpeditionRequirements,
  startExpedition,
} from "./systems/expeditions";
import {
  allRaidBosses,
  damageRaidBoss,
  isRaidBossUnlocked,
  raidCooldownLeft,
  startRaid,
  tickRaid,
} from "./systems/raid";
import { runAutoClicker } from "./systems/auto-clicker";
import {
  buyHeroTicket,
  castAbility,
  equipHero,
  heroMpMax,
  isAbilityEquipped,
  pullRandomHero,
  pullableHeroes,
  recruitHero,
  tickHeroes,
  unequipHero,
} from "./systems/heroes";
import { addGold } from "./systems/economy";
import {
  clearSaves,
  deserializeGame,
  loadGame,
  namespacedStorage,
  saveGame,
  serializeGame,
  storeSave,
  type StorageLike,
} from "./systems/save";
import {
  apiOrigin,
  clearSession,
  fetchLeaderboard,
  fetchServerSave,
  getStoredSession,
  loginAccount,
  pushServerSave,
  registerAccount,
  saveSession,
} from "./systems/accounts";
import { pendingTutorials } from "./systems/tutorials";
import type { TutorialDefinition } from "./data/tutorials";
import { TUTORIALS } from "./data/tutorials";
import {
  BATTLE_THEMES,
  FONT_THEMES,
  OVERALL_THEMES,
  STYLE_THEMES,
  type OverallThemeDefinition,
} from "./data/themes";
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
} from "./systems/prestige";
import { buyTreeNode, isTreeNodeAvailable, layerCurrency } from "./systems/tree";
import {
  buyUpgrade,
  isUpgradeUnlocked,
  upgradeRequirementLabel,
} from "./systems/upgrades";

function mustQuery<T extends Element = HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Element fehlt: ${selector}`);
  return node;
}

const STAT_LABELS: Record<string, string> = {
  dps: "DPS",
  click: "Klick",
  gold: "Gold",
  mana: "Mana",
  cps: "Klick/s",
};

const RARITY_LABELS: Record<string, string> = {
  common: "Gewöhnlich",
  rare: "Selten",
  epic: "Episch",
  legendary: "Legendär",
  mythic: "Mythisch",
  mysterious: "Geheimnisvoll",
};

const PORTRAITS: Record<string, string> = {
  swordsman: "\u2694\uFE0F",
  mage: "\u{1F9D9}",
  archer: "\u{1F3F9}",
  knight: "\u{1F6E1}\uFE0F",
  cleric: "\u2728",
  rogue: "\u{1F5E1}\uFE0F",
  bard: "\u{1F3BB}",
  druid: "\u{1F33F}",
  paladin: "\u{1F528}",
  dragonknight: "\u{1F432}",
  archmage: "\u{1F52E}",
  runemaster: "\u{1F5FF}",
  bladedancer: "\u{1F93A}",
  archdruid: "\u{1F332}",
  dragonpriestess: "\u{1F409}",
  shadowqueen: "\u{1F311}",
  starweaver: "\u{1F30C}",
  chaosknight: "\u{1F525}",
  worldbreaker: "\u{1F30D}",
  seelenjaegerin: "\u{1F47B}",
  schicksalsweberin: "\u{1F9F5}",
  titanenwaechter: "\u{1F5FB}",
  sturmruferin: "\u{1F329}\uFE0F",
  runenkaiser: "\u{1F451}",
  zeittaenzerin: "\u{1F570}\uFE0F",
  drachenlord: "\u{1F30B}",
  mondpriesterin: "\u{1F319}",
  schattenkaiser: "\u{1F977}",
  sternkoenigin: "\u{1F31F}",
  chaosmagier: "\u{1F300}",
  weltensaengerin: "\u{1F3B6}",
  gipfelstuermer: "\u{1F3D4}\uFE0F",
  urhexe: "\u{1F9F9}",
};

const MONSTER_SPRITES: Record<string, string> = Object.fromEntries(
  [
    ...AREAS.flatMap((area) => [...area.monsters, ...area.bosses]),
    ...Object.values(RAID_BOSSES).flat(),
  ].map((monster) => [monster.name, monster.sprite]),
);

// Sondermonster ohne Gebietseintrag
MONSTER_SPRITES["Phönix"] = "\u{1F426}\u200D\u{1F525}";

interface HubEntry {
  id: string;
  icon: string;
  title: string;
  description: string;
  enabled: boolean;
}

/** Einträge im Stadt-Zentrum. Gesperrte Einträge sind für spätere Meilensteine vorgesehen. */
const HUB_ENTRIES: HubEntry[] = [
  {
    id: "guildhouse",
    icon: "🏰",
    title: "Gildenhaus",
    description: "Deine Gefährten versammeln sich",
    enabled: true,
  },
  {
    id: "upgrades",
    icon: "📜",
    title: "Upgrades",
    description: "Immer stärker werden",
    enabled: true,
  },
  {
    id: "prestige",
    icon: "🔮",
    title: "Prestige",
    description: "Von vorne beginnen, stärker zurückkehren",
    enabled: true,
  },
  {
    id: "artifacts",
    icon: "💎",
    title: "Artefakte",
    description: "Schätze mit verborgener Macht",
    enabled: true,
  },
  {
    id: "guidebook",
    icon: "📚",
    title: "Guidebook",
    description: "Wissen für unterwegs",
    enabled: true,
  },
  {
    id: "halloffame",
    icon: "🏆",
    title: "Hall of Fame",
    description: "Ruhm, Ehre und große Taten",
    enabled: true,
  },
  {
    id: "dream",
    icon: "💤",
    title: "Schlafkammer",
    description: "Träume und stille Belohnungen",
    enabled: true,
  },
  {
    id: "workshop",
    icon: "⚒️",
    title: "Werkstatt",
    description: "Aus Rohstoffen Großes schmieden",
    enabled: true,
  },
  {
    id: "journey",
    icon: "🗺️",
    title: "Reise",
    description: "Weiter in die nächste Stadt",
    enabled: true,
  },
  {
    id: "settings",
    icon: "⚙️",
    title: "Einstellungen",
    description: "Alles nach deinem Geschmack",
    enabled: true,
  },
  {
    id: "credits",
    icon: "🎬",
    title: "Credits",
    description: "Wer dahinter steckt",
    enabled: true,
  },
];

const app = mustQuery<HTMLDivElement>("#app");

app.innerHTML = `
  <header class="topbar">
    <div class="topbar__gold">
      <span class="coin">&#129689;</span>
      <span id="stat-gold">0</span>
    </div>
    <div class="topbar__chips">
      <span class="chip hidden" id="mana-chip">Mana <b id="stat-mana-top">0</b></span>
      <span class="chip hidden" id="shard-chip">Splitter <b id="stat-shards">0</b></span>
      <span class="chip">DPS <b id="stat-dps">0</b></span>
      <span class="chip">Klick <b id="stat-click">0</b></span>
      <span class="chip" id="cps-chip">🖱️ Klick/s <b id="stat-cps">0</b></span>
      <span class="chip">Zone <b id="stat-zone">1</b></span>
      <span id="autosave-countdown" class="chip" title="Zeit bis zum nächsten Auto-Save">💾 15s</span>
      <span class="chip" id="account-chip">👤 <b id="account-name"></b></span>
      <button class="toggle account-logout" id="logout-btn" type="button">Abmelden</button>
    </div>
  </header>
  <main class="game">
    <aside class="panel side-panel" id="side-panel">
      <section class="screen-view" data-screen-view="hub">
        <header class="screen-header">
          <h2 class="screen-title">Stadt-Zentrum</h2>
        </header>
        <div class="hub-grid">
          ${HUB_ENTRIES.map(
            (entry) => `
              <button
                class="hub-card${entry.enabled ? "" : " hub-card--locked"}"
                ${entry.enabled ? `data-screen="${entry.id}"` : "disabled"}
                type="button"
              >
                <span class="hub-card__icon">${entry.icon}</span>
                <span class="hub-card__text">
                  <span class="hub-card__title">${entry.title}</span>
                  <span class="hub-card__desc">${entry.description}${entry.enabled ? "" : " · Bald"}</span>
                </span>
              </button>
            `,
          ).join("")}
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="guildhouse">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">🏰 Gildenhaus</h2>
        </header>
        <div class="settings">
          <div class="guildhouse-tabs">
            <button class="toggle guildhouse-tab--active" data-guild-tab="adventurers" type="button">⚔️ Abenteurer</button>
            <button class="toggle" data-guild-tab="heroes" type="button">🦸 Helden</button>
            <button class="toggle" data-guild-tab="guild" type="button">🏰 Gilde</button>
          </div>
          <div id="guildhouse-adventurers">
          <section class="settings__group">
            <h3 class="settings__heading">⚔️ Abenteurer</h3>
            <div id="buy-options" class="buy-options">
              <button class="buy-option buy-option--active" data-buy-amount="1" type="button">1×</button>
              <button class="buy-option" data-buy-amount="5" type="button">5×</button>
              <button class="buy-option" data-buy-amount="25" type="button">25×</button>
              <button class="buy-option" data-buy-amount="100" type="button">100×</button>
              <button class="buy-option" data-buy-amount="max" type="button">Max</button>
            </div>
            <div id="adventurer-list" class="card-list"></div>
          </section>
          </div>
          <div id="guildhouse-heroes" class="hidden">
          <section class="settings__group">
            <h3 class="settings__heading">🦸 Heldengruppe</h3>
            <p class="settings__note">Ausgerüstet: <b id="hero-slots">0 / 3</b></p>
            <p class="settings__note">MP: <b id="hero-mp">0 / 100</b></p>
            <div class="mpbar"><span id="mp-fill" class="mpbar__fill"></span></div>
            <p class="settings__note">Aktive Buffs: <b id="hero-buffs">–</b></p>
            <p class="settings__note">Tickets: <b id="hero-tickets">0</b></p>
            <div class="pull-actions">
              <button id="buy-ticket" class="toggle" type="button">Ticket kaufen (10 📖)</button>
              <button id="pull-hero" class="toggle" type="button">Zufälliger Held (1 🎟️)</button>
            </div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">🦸 Helden</h3>
            <div id="hero-list" class="card-list"></div>
          </section>
          </div>
          <div id="guildhouse-guild" class="hidden">
          <section class="settings__group">
            <h3 class="settings__heading">Laufende Expeditionen</h3>
            <p class="settings__note">Slots: <b id="expedition-slots">0 / 1</b></p>
            <div id="active-expeditions" class="card-list"></div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Aufträge</h3>
            <div id="expedition-list" class="card-list"></div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Boss-Raid</h3>
            <p class="settings__note">Status: <b id="raid-status">Bereit</b></p>
            <p class="monster__name" id="raid-boss-name">–</p>
            <div class="hpbar"><span id="raid-hp-fill" class="hpbar__fill hpbar__fill--boss"></span></div>
            <p class="settings__note"><span id="raid-hp">0 / 0</span> · <span id="raid-timer">–</span></p>
            <label class="settings__row">
              Schwierigkeit
              <select id="raid-difficulty">
                <option value="normal">Normal (1× HP · 1× Drops)</option>
                <option value="hard">Schwer (10× HP · 3× Drops)</option>
              </select>
            </label>
            <p class="settings__note">
              3 min Zeitlimit. Sieg: 1 h Abklingzeit · Niederlage: 15 min.
            </p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Raid-Bosse</h3>
            <div id="raid-boss-list" class="card-list"></div>
          </section>
          </div>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="upgrades">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Upgrades</h2>
        </header>
        <div class="accordion">
          <details class="accordion__item" open>
            <summary class="accordion__summary">Gold-Upgrades</summary>
            <div id="upgrade-list" class="card-list"></div>
          </details>
          <details class="accordion__item">
            <summary class="accordion__summary">Weitere Upgrades</summary>
            <p class="settings__note accordion__note">
              Platz für spätere Systeme (z. B. Runen- und Artefakt-Boni).
            </p>
          </details>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="settings">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Einstellungen</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Auto-Play</h3>
            <button id="mode-toggle" class="toggle" type="button">Fortschritt: Vorwärts</button>
            <button id="boss-retry-toggle" class="toggle" type="button">Boss-Retry: Aus</button>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Lautstärke</h3>
            <label class="settings__row">
              <span>Musik</span>
              <input id="music-volume" type="range" min="0" max="100" step="1" />
            </label>
            <label class="settings__row">
              <span>Effekte</span>
              <input id="sfx-volume" type="range" min="0" max="100" step="1" />
            </label>
            <p class="settings__note">Audio folgt später – die Werte werden schon gespeichert.</p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Effekte</h3>
            <button id="shake-toggle" class="toggle" type="button">Screen-Shake: An</button>
            <button id="crit-effects-toggle" class="toggle" type="button">Krit-Effekte: An</button>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Daten</h3>
            <p class="settings__note">Auto-Save alle 15 s · 3 rotierende Backup-Slots</p>
            <button id="export-save" class="toggle" type="button">Spielstand exportieren</button>
            <textarea id="import-save" class="save-textarea" rows="3" placeholder="Spielstand-JSON hier einfügen …"></textarea>
            <button id="import-save-btn" class="toggle" type="button">Spielstand importieren</button>
            <button id="reset-save" class="toggle" type="button">Spielstand zurücksetzen</button>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Feedback</h3>
            <p class="settings__note">Beim Senden werden Spielstand-Infos (Zone, Gold, Spielzeit) automatisch in eine TXT-Datei geschrieben.</p>
            <textarea id="feedback-text" class="save-textarea" rows="3" placeholder="Was möchtest du melden? (Bug, Idee, Balance …)"></textarea>
            <button id="feedback-send" class="toggle" type="button">Feedback senden</button>
            <p class="settings__note" id="feedback-status"></p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Statistiken</h3>
            <ul id="stats-list" class="stats-list"></ul>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Anzeige</h3>
            <label class="settings__row">
              Zahlenformat
              <select id="number-format">
                <option value="suffix">Suffixe (K, M, B, T …)</option>
                <option value="scientific">Wissenschaftlich</option>
                <option value="plain">Standard (bis B)</option>
              </select>
            </label>
            <button class="toggle" data-screen="themes" type="button">Designs wählen</button>
            <p class="settings__note">
              Weitere Optionen (UI-Größe, Sprache) folgen mit den nächsten
              Meilensteinen.
            </p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Entwickler</h3>
            <p class="settings__note">Dev-Tools per Code freischalten.</p>
            <input id="dev-code" class="save-textarea" type="password" placeholder="Code …" />
            <button id="dev-toggle" class="toggle" type="button">Aktivieren</button>
            <p class="settings__note" id="dev-status"></p>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="prestige">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Prestige</h2>
        </header>
        <div class="prestige">
          <div class="prestige__side">
            <section class="settings__group">
              <h3 class="settings__heading">Wiedergeburt (L1)</h3>
              <p class="settings__note">
                Mana: <b id="stat-mana">0</b> · Gewinn: <b id="mana-gain">0</b>
              </p>
              <button id="prestige-btn" class="toggle" type="button" disabled>
                Wiedergeburt (+0 Mana)
              </button>
              <p class="settings__note">
                Setzt Zone, Abenteurer-Level und normale Upgrades zurück.
                Mana und Mana-Tree bleiben.
              </p>
            </section>
            <section class="settings__group">
              <h3 class="settings__heading">Aufstieg (L2)</h3>
              <p class="settings__note">
                Erinnerungen: <b id="stat-memories">0</b> · Gewinn: <b id="memory-gain">0</b>
              </p>
              <button id="ascend-btn" class="toggle" type="button" disabled>
                Aufstieg (+0 Erinnerungen)
              </button>
              <p class="settings__note">
                Setzt Mana und den Mana-Tree zurück.
                Erinnerungen und Erinnerungs-Tree bleiben.
              </p>
            </section>
            <section class="settings__group">
              <h3 class="settings__heading">Transzendenz (L3)</h3>
              <p class="settings__note">
                Grimoire: <b id="stat-grimoire">0</b> · Gewinn: <b id="grimoire-gain">0</b>
              </p>
              <button id="transcend-btn" class="toggle" type="button" disabled>
                Transzendenz (+0 Grimoire)
              </button>
              <p class="settings__note">
                Setzt Erinnerungen und alle Trees darunter zurück.
                Grimoire und Grimoire-Tree bleiben.
              </p>
            </section>
            <section class="settings__group">
              <h3 class="settings__heading">Vermächtnis (L4)</h3>
              <p class="settings__note">
                Vermächtnis: <b id="stat-legacy">0</b> · Gewinn: <b id="legacy-gain">0</b>
              </p>
              <button id="legacy-btn" class="toggle" type="button" disabled>
                Vermächtnis antreten (+0)
              </button>
              <p class="settings__note">
                Setzt Mana, Erinnerungen, Grimoire und alle Trees darunter zurück.
                Vermächtnis und Vermächtnis-Tree bleiben.
              </p>
            </section>
            <section class="settings__group">
              <h3 class="settings__heading">Ruhm (L5)</h3>
              <p class="settings__note">
                Ruhm: <b id="stat-glory">0</b> · Gewinn: <b id="glory-gain">0</b>
              </p>
              <button id="glory-btn" class="toggle" type="button" disabled>
                Ruhm ernten (+0)
              </button>
              <p class="settings__note">
                Ab Stadt 1. Setzt L1–L4 und alle Trees darunter zurück.
                Ruhm und Ruhm-Tree bleiben.
              </p>
            </section>
            <section class="settings__group">
              <h3 class="settings__heading">Mythos (L6)</h3>
              <p class="settings__note">
                Mythos: <b id="stat-myth">0</b> · Gewinn: <b id="myth-gain">0</b>
              </p>
              <button id="myth-btn" class="toggle" type="button" disabled>
                Mythos ernten (+0)
              </button>
              <p class="settings__note">
                Ab Stadt 3. Setzt L1–L5 und alle Trees darunter zurück.
                Mythos und Mythos-Tree bleiben.
              </p>
            </section>
          </div>
          <section class="tree-graph">
            <h3 class="settings__heading">Upgrade-Tree <span id="tree-zoom" class="tree-zoom">100 %</span></h3>
            <div class="tree-tabs" id="tree-tabs">
              <button class="buy-option buy-option--active" data-tree-layer="l1" type="button">Mana</button>
              <button class="buy-option" data-tree-layer="l2" type="button">Erinnerungen</button>
              <button class="buy-option" data-tree-layer="l3" type="button">Grimoire</button>
              <button class="buy-option" data-tree-layer="l4" type="button">Vermächtnis</button>
              <button class="buy-option" data-tree-layer="l5" type="button">Ruhm</button>
              <button class="buy-option" data-tree-layer="l6" type="button">Mythos</button>
            </div>
            <div id="tree-area" class="tree-graph__area">
              <div id="tree-canvas" class="tree-canvas">
                <svg id="tree-branches" class="tree-branches"></svg>
                <div id="tree-tiers" class="tree-tiers"></div>
              </div>
            </div>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="artifacts">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Artefakte</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Ziehen</h3>
            <div class="pull-actions">
              <button id="pull-1" class="toggle" type="button">Ziehen ×1</button>
              <button id="pull-10" class="toggle" type="button">Ziehen ×10</button>
            </div>
            <p class="settings__note">Kosten: 1 Sternensplitter (🌠) pro Ziehung</p>
            <p class="settings__note">Letzte Züge: <b id="last-pulls">–</b></p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Ausrüstung</h3>
            <p class="settings__note">Slots: <b id="artifact-slots">0 / 2</b></p>
            <p class="settings__note">Ausgerüstet: <b id="equipped-summary">–</b></p>
            <p class="settings__note">
              Pity: Legendär <b id="pity-legendary">0 / 75</b> ·
              Mythisch <b id="pity-mythic">0 / 300</b>
            </p>
            <p class="settings__note">Letzter Fund: <b id="last-drop">–</b></p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Inventar</h3>
            <div class="artifact-toolbar">
              <label class="artifact-toolbar__field">
                Sortieren
                <select id="artifact-sort">
                  <option value="copies">Meisten Kopien</option>
                  <option value="rarity">Rarität</option>
                  <option value="stat">Buff-Art</option>
                </select>
              </label>
              <label class="artifact-toolbar__field">
                Buff-Art
                <select id="artifact-filter-stat">
                  <option value="all">Alle</option>
                  <option value="dps">DPS</option>
                  <option value="click">Klick</option>
                  <option value="gold">Gold</option>
                  <option value="mana">Mana</option>
                  <option value="cps">Klick/s</option>
                </select>
              </label>
              <label class="artifact-toolbar__field">
                Rarität
                <select id="artifact-filter-rarity">
                  <option value="all">Alle</option>
                  <option value="common">Gewöhnlich</option>
                  <option value="rare">Selten</option>
                  <option value="epic">Episch</option>
                  <option value="legendary">Legendär</option>
                  <option value="mythic">Mythisch</option>
                </select>
              </label>
            </div>
            <div id="artifact-list" class="card-list"></div>
          </section>
          <section class="settings__group">
            <details class="accordion__item">
              <summary class="accordion__summary">Index (alle Items)</summary>
              <ul id="artifact-index" class="artifact-index"></ul>
            </details>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="workshop">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Werkstatt</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Materialien</h3>
            <ul id="material-list" class="material-list"></ul>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Rezepte</h3>
            <div id="recipe-list" class="card-list"></div>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="credits">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">🎬 Credits</h2>
        </header>
        <div class="settings">
          <section class="settings__group credits-hero">
            <div class="credits-logo">🎮</div>
            <h3 class="credits-studio">Idle Hero Clicker</h3>
            <p class="credits-line">Ein Spiel von <b>EinsGames</b></p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Macher</h3>
            <p class="settings__note">Idee, Programmierung &amp; Design — <b>EinsGames</b></p>
            <p class="settings__note">Tests &amp; Feedback — Freunde, Familie und fleißige Heldinnen &amp; Helden</p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Technik</h3>
            <p class="settings__note">TypeScript · Vite · Node.js</p>
            <p class="settings__note">Version 0.1.0</p>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="themes">
        <header class="screen-header">
          <button class="back-btn" data-screen="settings" type="button">&#8592;</button>
          <h2 class="screen-title">Designs</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Gesamt-Designs</h3>
            <p class="settings__note">Fertige Designs – überschreiben alle Einzeloptionen.</p>
            <div id="overall-grid" class="theme-grid"></div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Farben</h3>
            <p class="settings__note">Farbe im Feld anklicken oder gedrückt halten und ziehen.</p>
            <div id="color-picker" class="color-picker" title="Farbe wählen">
              <span id="color-picker-marker" class="color-picker__marker"></span>
            </div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Stil</h3>
            <p class="settings__note">Rahmen, Schatten und Schrift.</p>
            <div id="style-grid" class="theme-grid"></div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Schriftart</h3>
            <div id="font-grid" class="theme-grid"></div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Kampfbereich</h3>
            <p class="settings__note">Unabhängig vom UI-Design wählbar.</p>
            <div id="battle-theme-grid" class="theme-grid"></div>
            <div id="battle-color-picker" class="color-picker color-picker--battle" title="Kampfbereich-Farbe wählen">
              <span id="battle-color-marker" class="color-picker__marker"></span>
            </div>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="journey">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Reise</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Nächste Stadt</h3>
            <p class="settings__note">Aktuelle Stadt: <b id="city-index">1</b></p>
            <p class="settings__note">Karten-Fragmente: <b id="map-fragments">0</b></p>
            <p class="settings__note">Reise ab Zone <b id="city-require">200</b> · Gewinn: <b id="city-gain">0</b> Fragmente</p>
            <button id="travel-btn" class="toggle" type="button">Weiterreisen</button>
            <p class="settings__note">
              Jede Stadt: ×2 auf alle Währungen, ×1,5 auf DPS &amp; Klick.
              Artefakt-Buffs wirken wieder ab Zone 100, Helden ab Zone 150.
            </p>
          </section>
          <section class="tree-graph">
            <h3 class="settings__heading">Stadt-Tree</h3>
            <div id="city-tree-area" class="tree-graph__area">
              <div id="city-tree-canvas" class="tree-canvas">
                <svg id="city-tree-branches" class="tree-branches"></svg>
                <div id="city-tree-nodes" class="tree-tiers"></div>
              </div>
            </div>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="guidebook">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Guidebook</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Tutorials</h3>
            <div class="accordion">
              ${TUTORIALS.map(
                (tutorial) => `
                  <details class="accordion__item">
                    <summary class="accordion__summary">${tutorial.title}</summary>
                    <p class="settings__note accordion__note">${tutorial.text}</p>
                  </details>
                `,
              ).join("")}
            </div>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Zahlen-Suffixe</h3>
            <p class="settings__note">Von klein nach groß – umschaltbar unter Einstellungen → Zahlenformat.</p>
            <ul class="affix-list">
              ${NUMBER_AFFIXES.map(
                (affix) => `
                  <li class="affix-list__entry">
                    <b>${affix.suffix || "1"}</b>
                    <span>${affix.name}</span>
                    <span class="affix-list__value">10^${affix.exponent}</span>
                  </li>
                `,
              ).join("")}
            </ul>
          </section>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="halloffame">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">🏆 Hall of Fame</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">👤 Mein Profil</h3>
            <div class="profile-head">
              <span id="profile-avatar" class="profile-avatar">👤</span>
              <div>
                <div id="profile-name" class="profile-name"></div>
                <div id="profile-title-text" class="profile-title-text"></div>
                <p class="settings__note" id="profile-meta"></p>
              </div>
            </div>
            <p class="settings__note">Titel wählen:</p>
            <div id="profile-titles" class="profile-titles"></div>
            <label class="settings__row">Lieblingsheld
              <select id="profile-favorite"></select>
            </label>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">🏆 Höchste Zone erreicht</h3>
            <div id="leaderboard-list" class="leaderboard-list">
              <p class="settings__note">Noch nicht geladen.</p>
            </div>
            <button id="leaderboard-refresh" class="toggle" type="button">Aktualisieren</button>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">🏅 Errungenschaften</h3>
            <p class="settings__note">Freigeschaltet: <b id="achievement-count">0 / 0</b></p>
            <p class="settings__note" id="achievement-bonus"></p>
            <div class="achievement-progress"><span id="achievement-fill" class="achievement-progress__fill"></span></div>
          </section>
          <div id="achievement-grid" class="achievement-grid"></div>
        </div>
      </section>
      <section class="screen-view hidden" data-screen-view="dream">
        <header class="screen-header">
          <button class="back-btn" data-screen="hub" type="button">&#8592;</button>
          <h2 class="screen-title">Schlafkammer</h2>
        </header>
        <div class="settings">
          <section class="settings__group">
            <h3 class="settings__heading">Offline-Fortschritt</h3>
            <p class="settings__note">Traumstaub: <b id="dream-dust">0</b> · insgesamt gesammelt: <b id="dream-dust-lifetime">0</b></p>
            <p class="settings__note">Offline-Zeitlimit: <b id="offline-cap">8 h</b> · Geschwindigkeit: <b id="offline-speed">×1</b></p>
            <p class="settings__note">Artefakt-Würfe bei Rückkehr: <b id="offline-rolls">0</b></p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">🎁 Tägliche Belohnung</h3>
            <p class="settings__note" id="daily-status">…</p>
            <button id="daily-claim" class="toggle" type="button">Belohnung abholen</button>
            <p class="settings__note">Serie: jeden Tag abholen – Tag 7 gibt 3 Tickets. Es gibt Gold (30 Min. deiner Rate × Tag), Traumstaub und an Tag 3/7 Tickets.</p>
          </section>
          <section class="settings__group">
            <h3 class="settings__heading">Traum-Upgrades</h3>
            <div id="offline-upgrade-list" class="card-list"></div>
          </section>
        </div>
      </section>
    </aside>
    <section class="battle">
      <span class="torch torch--left"></span>
      <span class="torch torch--right"></span>
      <span class="battle-decor battle-decor--dust" aria-hidden="true"></span>
      <span class="battle-decor battle-decor--web battle-decor--web-left" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none" aria-hidden="true">
          <g stroke="#efe6d0" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round">
            <path d="M0 0L140 14M0 0L124 58M0 0L94 104M0 0L48 130M0 0L12 140" />
            <path d="M35 4Q29 8 32 15Q24 18 23 26Q15 27 12 33Q6 32 3 35" />
            <path d="M65 7Q52 14 59 28Q46 35 43 48Q29 52 22 61Q12 59 6 65" />
            <path d="M94 10Q78 20 86 40Q68 52 64 71Q44 76 33 89Q18 86 8 95" />
            <path d="M124 13Q104 28 113 53Q92 68 84 93Q58 102 43 118Q24 114 11 125" />
          </g>
          <path d="M112 0v13" stroke="#17110b" stroke-width="1.4" />
          <g stroke="#17110b" stroke-width="1.6" stroke-linecap="round" fill="none">
            <path d="M112 21l-8-4M112 24l9-3M112 27l-9 1M112 30l8 4" />
          </g>
          <ellipse cx="112" cy="25" rx="5.5" ry="7" fill="#17110b" />
          <circle cx="112" cy="16" r="3.2" fill="#17110b" />
        </svg>
      </span>
      <span class="battle-decor battle-decor--web battle-decor--web-right" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none" aria-hidden="true">
          <g stroke="#efe6d0" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round">
            <path d="M0 0L140 14M0 0L124 58M0 0L94 104M0 0L48 130M0 0L12 140" />
            <path d="M35 4Q29 8 32 15Q24 18 23 26Q15 27 12 33Q6 32 3 35" />
            <path d="M65 7Q52 14 59 28Q46 35 43 48Q29 52 22 61Q12 59 6 65" />
            <path d="M94 10Q78 20 86 40Q68 52 64 71Q44 76 33 89Q18 86 8 95" />
            <path d="M124 13Q104 28 113 53Q92 68 84 93Q58 102 43 118Q24 114 11 125" />
          </g>
        </svg>
      </span>
      <div class="battle__zone">
        <button id="zone-prev" class="zone-btn" type="button" title="Vorherige Zone (halten zum schnellen Wechsel)">&#9664;</button>
        <span><b id="area-label">Wald</b> · Zone <b id="zone-label">1</b> · Monster <b id="zone-progress">0 / 10</b></span>
        <button id="zone-next" class="zone-btn" type="button" title="Nächste Zone (halten zum schnellen Wechsel)">&#9654;</button>
      </div>
      <div class="battle-autoplay">
        <button id="auto-mode-btn" class="toggle autoplay-btn" type="button">⏩ Auto: Weiter</button>
        <button id="auto-boss-btn" class="toggle autoplay-btn" type="button">🔁 Boss-Retry: Aus</button>
      </div>
      <button id="monster" class="monster" type="button">
        <span id="monster-sprite" class="monster__sprite">&#128121;</span>
        <span id="crit-burst" class="crit-burst"></span>
        <span id="crit-popup" class="crit-popup"></span>
        <span id="monster-name" class="monster__name">Goblin</span>
        <span class="hpbar"><span id="hp-fill" class="hpbar__fill"></span></span>
        <span class="timerbar hidden" id="timer-wrap"><span id="timer-fill" class="timerbar__fill"></span></span>
        <span id="monster-hp" class="monster__hp">10 / 10</span>
        <span id="boss-timer-text" class="monster__hp"></span>
      </button>
      <p id="battle-hint" class="battle__hint">Klicke auf das Monster, um anzugreifen.</p>
      <div class="battle-heroes">
        <div class="battle-heroes__top">
          <span class="battle-heroes__label">Helden</span>
          <span class="battle-heroes__mp" id="battle-mp">0 / 100 MP</span>
        </div>
        <div class="mpbar mpbar--battle"><span id="battle-mp-fill" class="mpbar__fill"></span></div>
        <div id="battle-hero-list" class="battle-hero-list"></div>
      </div>
    </section>
  </main>
  <div id="tutorial-overlay" class="tutorial-overlay hidden">
    <div class="tutorial-modal">
      <h2 id="tutorial-title" class="tutorial-modal__title"></h2>
      <p id="tutorial-text" class="tutorial-modal__text"></p>
      <button id="tutorial-next" class="toggle" type="button">Weiter</button>
    </div>
  </div>
  <div id="fx-overlay" class="fx-overlay hidden" data-kind="" aria-hidden="true">
    <div class="fx-stage">
      <div id="fx-forge" class="fx-forge">
        <svg class="fx-forge-svg" viewBox="0 0 260 190" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="fx-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#c7cedb" />
              <stop offset="0.5" stop-color="#8d95a3" />
              <stop offset="1" stop-color="#4c515b" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="170" rx="94" ry="10" fill="#000000" opacity="0.35" />
          <rect class="fx-workpiece" x="116" y="84" width="50" height="10" rx="4" fill="#ffb45e" />
          <path d="M26 104L78 94H184L218 106L186 118H74Z" fill="#9aa3b1" stroke="#0b0b0e" stroke-width="3.5" stroke-linejoin="round" />
          <polygon points="80,96 182,96 212,106 188,112 84,104" fill="#e8edf3" opacity="0.75" />
          <polygon points="102,118 158,118 158,136 102,136" fill="#6d7582" stroke="#0b0b0e" stroke-width="3" />
          <path d="M76 136H184V156H76Z" fill="#3c4149" stroke="#0b0b0e" stroke-width="3" />
          <rect x="60" y="156" width="140" height="12" rx="3" fill="#23242a" stroke="#0b0b0e" stroke-width="3" />
          <path d="M96 109h34M150 107l18 4" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2" />
          <circle cx="93" cy="146" r="3.5" fill="#cfd6e0" stroke="#0b0b0e" stroke-width="1.5" />
          <circle cx="167" cy="146" r="3.5" fill="#cfd6e0" stroke="#0b0b0e" stroke-width="1.5" />
          <g class="fx-sparks" stroke="#ffd166" stroke-width="3" stroke-linecap="round">
            <path d="M124 80L106 62M134 78L128 56M146 80L160 62M116 84L94 76M156 84L178 78" />
          </g>
          <g class="fx-hammer">
            <path d="M215 140L146 44" stroke="#7a4a22" stroke-width="11" stroke-linecap="round" />
            <path d="M215 140L146 44" stroke="#9a6432" stroke-width="5" stroke-linecap="round" />
            <rect x="112" y="30" width="68" height="27" rx="7" transform="rotate(-36 146 44)" fill="url(#fxSteel)" stroke="#0b0b0e" stroke-width="3.5" />
            <rect x="112" y="30" width="68" height="8" rx="4" transform="rotate(-36 146 44)" fill="#ffffff" opacity="0.18" />
          </g>
        </svg>
      </div>
      <div id="fx-chest" class="fx-chest" data-rarity="common">
        <span class="fx-chest-glow"></span>
        <svg class="fx-chest-svg" viewBox="0 0 220 170" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="fx-wood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#8a5a30" />
              <stop offset="1" stop-color="#5e3d1e" />
            </linearGradient>
            <radialGradient id="fxGlowGrad" cx="50%" cy="68%" r="62%">
              <stop offset="0%" stop-color="#fff6dd" stop-opacity="0.95" />
              <stop offset="38%" style="stop-color:var(--fx-glow)" stop-opacity="0.9" />
              <stop offset="72%" style="stop-color:var(--fx-glow)" stop-opacity="0.45" />
              <stop offset="100%" style="stop-color:var(--fx-glow)" stop-opacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="110" cy="152" rx="80" ry="10" fill="#000000" opacity="0.35" />
          <ellipse class="fx-chest-mouth" cx="110" cy="80" rx="74" ry="17" fill="url(#fxGlowGrad)" />
          <g class="fx-chest-lid">
            <path d="M25 82V58Q25 34 52 34H168Q195 34 195 58V82Z" fill="#7a4b26" stroke="#140c04" stroke-width="3.5" />
            <path d="M35 78V60Q35 44 56 44H164Q185 44 185 60V78Z" fill="#4a2c14" stroke="#2a180a" stroke-width="2" />
            <rect x="52" y="38" width="12" height="44" fill="#3a3b42" />
            <rect x="156" y="38" width="12" height="44" fill="#3a3b42" />
            <path d="M52 40H168" stroke="#ffffff" stroke-opacity="0.14" stroke-width="4" />
            <circle cx="32" cy="74" r="2.5" fill="#1c1208" />
            <circle cx="188" cy="74" r="2.5" fill="#1c1208" />
          </g>
          <rect x="25" y="82" width="170" height="62" rx="8" fill="#54341a" stroke="#1c1208" stroke-width="3" />
          <rect x="52" y="82" width="12" height="62" fill="#3a3b42" />
          <rect x="156" y="82" width="12" height="62" fill="#3a3b42" />
          <rect x="25" y="82" width="170" height="9" fill="#2c1c0e" />
          <rect x="100" y="64" width="20" height="27" rx="4" fill="#ffc94d" stroke="#8a6a1f" stroke-width="2" />
          <circle cx="110" cy="75" r="4" fill="#1c1208" />
          <rect x="108" y="76" width="4" height="9" fill="#1c1208" />
        </svg>
      </div>
      <p id="fx-caption" class="fx-caption"></p>
    </div>
  </div>
  <div id="account-overlay" class="account-overlay hidden">
    <div class="account-card">
      <h2 class="account-title">⚔️ Idle Hero Clicker</h2>
      <p class="account-sub">Melde dich an oder erstelle ein Konto – jeder Spielstand gehört zu deinem Konto.</p>
      <div class="account-tabs">
        <button id="account-tab-login" class="toggle account-tab--active" type="button">Anmelden</button>
        <button id="account-tab-register" class="toggle" type="button">Registrieren</button>
      </div>
      <form id="account-form" class="account-form">
        <label class="account-field">Benutzername
          <input id="account-username" type="text" autocomplete="username" placeholder="z. B. Nick_123" />
        </label>
        <label class="account-field">Passwort
          <input id="account-password" type="password" autocomplete="current-password" placeholder="mindestens 6 Zeichen" />
        </label>
        <p id="account-message" class="account-message"></p>
        <button id="account-submit" class="toggle account-submit" type="submit">Anmelden</button>
      </form>
      <p class="account-hint">Lokales Demo-Konto ohne Server – Passwort wird nur einfach gehasht gespeichert. Bitte nichts Wichtiges verwenden.</p>
    </div>
  </div>
  <div id="achievement-toast" class="achievement-toast hidden"></div>
`;

const storedSession = getStoredSession(localStorage);
const NOOP_STORAGE: StorageLike = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};
const activeStorage: StorageLike = storedSession
  ? namespacedStorage(storedSession.userKey)
  : NOOP_STORAGE;
// Start-Snapshot der lokalen Stände (vor dem ersten Autosave), damit ein
// frisch geschriebener lokaler Stand den Server-Abgleich nicht verfälscht.
const startupLocalRaw = storedSession
  ? localStorage.getItem(`gotc-save:${storedSession.userKey}`)
  : null;
const startupLegacyRaw = localStorage.getItem("gotc-save");
const initialState =
  (storedSession ? loadGame(activeStorage) : null) ??
  (storedSession ? loadGame(localStorage) : null);
const state: GameState = initialState ?? createInitialState();

// Dev-Tools sind ausschließlich auf dem Dev_Tests-Konto aktivierbar
if (storedSession?.userKey !== "dev_tests") {
  state.devTools = false;
}

// Heutigen Kalendertag als Login-Tag zählen (nur mit angemeldetem Konto)
if (storedSession) {
  recordLoginDay(state);
}

const el = {
  zone: mustQuery("#stat-zone"),
  zoneLabel: mustQuery("#zone-label"),
  areaLabel: mustQuery("#area-label"),
  zoneProgress: mustQuery("#zone-progress"),
  zonePrev: mustQuery<HTMLButtonElement>("#zone-prev"),
  zoneNext: mustQuery<HTMLButtonElement>("#zone-next"),
  gold: mustQuery("#stat-gold"),
  dps: mustQuery("#stat-dps"),
  click: mustQuery("#stat-click"),
  monster: mustQuery<HTMLButtonElement>("#monster"),
  critPopup: mustQuery("#crit-popup"),
  critBurst: mustQuery("#crit-burst"),
  battle: mustQuery(".battle"),
  monsterSprite: mustQuery("#monster-sprite"),
  monsterName: mustQuery("#monster-name"),
  monsterHp: mustQuery("#monster-hp"),
  hpFill: mustQuery("#hp-fill"),
  timerWrap: mustQuery("#timer-wrap"),
  timerFill: mustQuery("#timer-fill"),
  bossTimerText: mustQuery("#boss-timer-text"),
  battleHint: mustQuery("#battle-hint"),
  modeToggle: mustQuery<HTMLButtonElement>("#mode-toggle"),
  bossRetryToggle: mustQuery<HTMLButtonElement>("#boss-retry-toggle"),
  autoplayModeBtn: mustQuery<HTMLButtonElement>("#auto-mode-btn"),
  autoplayBossBtn: mustQuery<HTMLButtonElement>("#auto-boss-btn"),
  autosaveCountdown: mustQuery("#autosave-countdown"),
  musicVolume: mustQuery<HTMLInputElement>("#music-volume"),
  sfxVolume: mustQuery<HTMLInputElement>("#sfx-volume"),
  numberFormat: mustQuery<HTMLSelectElement>("#number-format"),
  shakeToggle: mustQuery<HTMLButtonElement>("#shake-toggle"),
  critEffectsToggle: mustQuery<HTMLButtonElement>("#crit-effects-toggle"),
  exportSave: mustQuery<HTMLButtonElement>("#export-save"),
  importSave: mustQuery<HTMLTextAreaElement>("#import-save"),
  importSaveBtn: mustQuery<HTMLButtonElement>("#import-save-btn"),
  resetSave: mustQuery<HTMLButtonElement>("#reset-save"),
  devCode: mustQuery<HTMLInputElement>("#dev-code"),
  devToggle: mustQuery<HTMLButtonElement>("#dev-toggle"),
  devStatus: mustQuery("#dev-status"),
  achievementCount: mustQuery("#achievement-count"),
  achievementFill: mustQuery("#achievement-fill"),
  achievementGrid: mustQuery("#achievement-grid"),
  achievementToast: mustQuery("#achievement-toast"),
  dreamDust: mustQuery("#dream-dust"),
  dreamDustLifetime: mustQuery("#dream-dust-lifetime"),
  dailyStatus: mustQuery("#daily-status"),
  dailyClaim: mustQuery<HTMLButtonElement>("#daily-claim"),
  achievementBonus: mustQuery("#achievement-bonus"),
  profileAvatar: mustQuery("#profile-avatar"),
  profileName: mustQuery("#profile-name"),
  profileTitleText: mustQuery("#profile-title-text"),
  profileMeta: mustQuery("#profile-meta"),
  profileTitles: mustQuery("#profile-titles"),
  profileFavorite: mustQuery<HTMLSelectElement>("#profile-favorite"),
  offlineCap: mustQuery("#offline-cap"),
  offlineSpeed: mustQuery("#offline-speed"),
  offlineRolls: mustQuery("#offline-rolls"),
  offlineUpgradeList: mustQuery("#offline-upgrade-list"),
  leaderboardList: mustQuery("#leaderboard-list"),
  leaderboardRefresh: mustQuery<HTMLButtonElement>("#leaderboard-refresh"),
  feedbackText: mustQuery<HTMLTextAreaElement>("#feedback-text"),
  feedbackSend: mustQuery<HTMLButtonElement>("#feedback-send"),
  feedbackStatus: mustQuery("#feedback-status"),
  tutorialOverlay: mustQuery("#tutorial-overlay"),
  fxOverlay: mustQuery("#fx-overlay"),
  fxForge: mustQuery("#fx-forge"),
  fxChest: mustQuery("#fx-chest"),
  fxCaption: mustQuery("#fx-caption"),
  accountOverlay: mustQuery("#account-overlay"),
  accountChip: mustQuery("#account-chip"),
  accountName: mustQuery("#account-name"),
  logoutBtn: mustQuery<HTMLButtonElement>("#logout-btn"),
  accountForm: mustQuery<HTMLFormElement>("#account-form"),
  accountUsername: mustQuery<HTMLInputElement>("#account-username"),
  accountPassword: mustQuery<HTMLInputElement>("#account-password"),
  accountMessage: mustQuery("#account-message"),
  accountSubmit: mustQuery<HTMLButtonElement>("#account-submit"),
  accountTabLogin: mustQuery<HTMLButtonElement>("#account-tab-login"),
  accountTabRegister: mustQuery<HTMLButtonElement>("#account-tab-register"),
  tutorialTitle: mustQuery("#tutorial-title"),
  tutorialText: mustQuery("#tutorial-text"),
  tutorialNext: mustQuery<HTMLButtonElement>("#tutorial-next"),
  cpsChip: mustQuery("#cps-chip"),
  cps: mustQuery("#stat-cps"),
  manaChip: mustQuery("#mana-chip"),
  manaTop: mustQuery("#stat-mana-top"),
  shardChip: mustQuery("#shard-chip"),
  shards: mustQuery("#stat-shards"),
  mana: mustQuery("#stat-mana"),
  manaGain: mustQuery("#mana-gain"),
  prestigeBtn: mustQuery<HTMLButtonElement>("#prestige-btn"),
  memories: mustQuery("#stat-memories"),
  memoryGain: mustQuery("#memory-gain"),
  ascendBtn: mustQuery<HTMLButtonElement>("#ascend-btn"),
  grimoire: mustQuery("#stat-grimoire"),
  grimoireGain: mustQuery("#grimoire-gain"),
  transcendBtn: mustQuery<HTMLButtonElement>("#transcend-btn"),
  legacy: mustQuery("#stat-legacy"),
  legacyGain: mustQuery("#legacy-gain"),
  legacyBtn: mustQuery<HTMLButtonElement>("#legacy-btn"),
  glory: mustQuery("#stat-glory"),
  gloryGain: mustQuery("#glory-gain"),
  gloryBtn: mustQuery<HTMLButtonElement>("#glory-btn"),
  myth: mustQuery("#stat-myth"),
  mythGain: mustQuery("#myth-gain"),
  mythBtn: mustQuery<HTMLButtonElement>("#myth-btn"),
  treeTabs: mustQuery("#tree-tabs"),
  treeArea: mustQuery("#tree-area"),
  treeCanvas: mustQuery("#tree-canvas"),
  treeBranches: mustQuery<SVGSVGElement>("#tree-branches"),
  treeTiers: mustQuery("#tree-tiers"),
  treeZoom: mustQuery("#tree-zoom"),
  artifactSlots: mustQuery("#artifact-slots"),
  equippedSummary: mustQuery("#equipped-summary"),
  pityLegendary: mustQuery("#pity-legendary"),
  pityMythic: mustQuery("#pity-mythic"),
  lastDrop: mustQuery("#last-drop"),
  artifactSort: mustQuery<HTMLSelectElement>("#artifact-sort"),
  artifactFilterStat: mustQuery<HTMLSelectElement>("#artifact-filter-stat"),
  artifactFilterRarity: mustQuery<HTMLSelectElement>("#artifact-filter-rarity"),
  artifactList: mustQuery("#artifact-list"),
  artifactIndex: mustQuery("#artifact-index"),
  expeditionSlots: mustQuery("#expedition-slots"),
  activeExpeditions: mustQuery("#active-expeditions"),
  expeditionList: mustQuery("#expedition-list"),
  materialList: mustQuery("#material-list"),
  recipeList: mustQuery("#recipe-list"),
  raidStatus: mustQuery("#raid-status"),
  raidBossName: mustQuery("#raid-boss-name"),
  raidHp: mustQuery("#raid-hp"),
  raidHpFill: mustQuery("#raid-hp-fill"),
  raidTimer: mustQuery("#raid-timer"),
  raidDifficulty: mustQuery<HTMLSelectElement>("#raid-difficulty"),
  raidBossList: mustQuery("#raid-boss-list"),
  statsList: mustQuery("#stats-list"),
  styleGrid: mustQuery("#style-grid"),
  overallGrid: mustQuery("#overall-grid"),
  fontGrid: mustQuery("#font-grid"),
  colorPicker: mustQuery("#color-picker"),
  colorPickerMarker: mustQuery("#color-picker-marker"),
  battleColorPicker: mustQuery("#battle-color-picker"),
  battleColorMarker: mustQuery("#battle-color-marker"),
  battleThemeGrid: mustQuery("#battle-theme-grid"),
  heroSlots: mustQuery("#hero-slots"),
  heroMp: mustQuery("#hero-mp"),
  mpFill: mustQuery("#mp-fill"),
  heroBuffs: mustQuery("#hero-buffs"),
  heroList: mustQuery("#hero-list"),
  heroTickets: mustQuery("#hero-tickets"),
  buyTicket: mustQuery<HTMLButtonElement>("#buy-ticket"),
  pullHero: mustQuery<HTMLButtonElement>("#pull-hero"),
  battleMp: mustQuery("#battle-mp"),
  battleMpFill: mustQuery("#battle-mp-fill"),
  battleHeroList: mustQuery("#battle-hero-list"),
  cityIndex: mustQuery("#city-index"),
  mapFragments: mustQuery("#map-fragments"),
  cityGain: mustQuery("#city-gain"),
  travelBtn: mustQuery<HTMLButtonElement>("#travel-btn"),
  cityRequire: mustQuery("#city-require"),
  cityTreeArea: mustQuery("#city-tree-area"),
  cityTreeCanvas: mustQuery("#city-tree-canvas"),
  cityTreeBranches: mustQuery<SVGSVGElement>("#city-tree-branches"),
  cityTreeNodes: mustQuery("#city-tree-nodes"),
  pull1: mustQuery<HTMLButtonElement>("#pull-1"),
  pull10: mustQuery<HTMLButtonElement>("#pull-10"),
  lastPulls: mustQuery("#last-pulls"),
  game: mustQuery(".game"),
  sidePanel: mustQuery("#side-panel"),
  buyOptions: mustQuery("#buy-options"),
  adventurerList: mustQuery("#adventurer-list"),
  upgradeList: mustQuery("#upgrade-list"),
};

let buyAmount: BuyAmount = 1;
let devbar: HTMLDivElement | null = null;
/** Dev-Werkzeug: friert alle zeitbasierten Abläufe ein. */
let timeFrozen = false;

type ArtifactSort = "copies" | "rarity" | "stat";

let artifactSort: ArtifactSort = "copies";
let artifactFilterStat = "all";
let artifactFilterRarity = "all";

el.artifactSort.addEventListener("change", () => {
  artifactSort = el.artifactSort.value as ArtifactSort;
  render();
});

el.artifactFilterStat.addEventListener("change", () => {
  artifactFilterStat = el.artifactFilterStat.value;
  render();
});

el.artifactFilterRarity.addEventListener("change", () => {
  artifactFilterRarity = el.artifactFilterRarity.value;
  render();
});

el.sidePanel.addEventListener("click", (event) => {
  const guildTab = (event.target as HTMLElement).closest<HTMLElement>("[data-guild-tab]");
  if (guildTab) {
    playSfx("ui");
    showGuildhouseTab(guildTab.dataset.guildTab ?? "adventurers");
    return;
  }

  const nav = (event.target as HTMLElement).closest<HTMLElement>("[data-screen]");
  if (!nav) return;
  playSfx("ui");
  showScreen(nav.dataset.screen ?? "hub");
});

/** Screens, die die volle Breite nutzen (Kampfbereich ausgeblendet). */
const FULL_WIDTH_SCREENS = new Set(["prestige", "journey"]);

let currentScreen = "hub";

function showScreen(id: string): void {
  currentScreen = id;

  for (const view of el.sidePanel.querySelectorAll<HTMLElement>("[data-screen-view]")) {
    view.classList.toggle("hidden", view.dataset.screenView !== id);
  }

  el.game.classList.toggle("game--full", FULL_WIDTH_SCREENS.has(id));

  if (id === "prestige") {
    drawTreeConnections();
    centerTreeScroll();
  }

  if (id === "journey") {
    drawCityTreeBranches();
    centerCityTree();
  }

  if (id === "halloffame") {
    void refreshLeaderboard();
  }
}

/** Bestenliste (höchste Zone) vom Server laden und anzeigen. */
async function refreshLeaderboard(): Promise<void> {
  const session = getStoredSession(localStorage);
  if (!session) {
    el.leaderboardList.innerHTML =
      `<p class="settings__note">Bitte zuerst anmelden.</p>`;
    return;
  }

  el.leaderboardList.innerHTML =
    `<p class="settings__note">Lade Bestenliste …</p>`;
  const entries = await fetchLeaderboard(session);
  if (!entries) {
    el.leaderboardList.innerHTML =
      `<p class="settings__note">Bestenliste nicht verfügbar (Server prüfen).</p>`;
    return;
  }
  if (entries.length === 0) {
    el.leaderboardList.innerHTML =
      `<p class="settings__note">Noch keine Spieler.</p>`;
    return;
  }

  const medals = ["🥇", "🥈", "🥉"];
  el.leaderboardList.innerHTML = entries
    .map((entry) => {
      const own = entry.username === session.username;
      const rankLabel = medals[entry.rank - 1] ?? `${entry.rank}.`;
      const favorite = HERO_DEFINITIONS.find((h) => h.id === entry.favoriteHeroId);
      const favoriteText = favorite ? `${favorite.sprite} ` : "";
      const titleText = entry.title
        ? ` <span class="leaderboard-title">${entry.title}</span>`
        : "";
      return `<div class="leaderboard-row leaderboard-row--rank${entry.rank}${own ? " leaderboard-row--own" : ""}"><span class="leaderboard-rank">${rankLabel}</span><span class="leaderboard-name">${favoriteText}${entry.username}${titleText}</span><span class="leaderboard-meta">Zone ${formatNumber(entry.zone)} · Reisen ${entry.travels}</span></div>`;
    })
    .join("");
}

/** Tab im Gildenhaus wechseln (zeigt nur den gewählten Bereich). */
function showGuildhouseTab(tab: string): void {
  for (const id of ["adventurers", "heroes", "guild"]) {
    document.querySelector(`#guildhouse-${id}`)?.classList.toggle("hidden", id !== tab);
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-guild-tab]")) {
    button.classList.toggle("guildhouse-tab--active", button.dataset.guildTab === tab);
  }
}

el.leaderboardRefresh.addEventListener("click", () => {
  void refreshLeaderboard();
});

window.addEventListener("resize", () => {
  if (currentScreen === "prestige") {
    drawTreeConnections();
  }
});

/** Zeichnet die Zweige zwischen den Tree-Knoten (SVG-Overlay). */
function drawTreeConnections(): void {
  const container = el.treeCanvas.getBoundingClientRect();
  if (container.width === 0 || container.height === 0) return; // Screen versteckt

  const paths: string[] = [];

  for (const node of TREE_NODES) {
    for (const requiredId of node.requires) {
      const child = el.treeTiers.querySelector(`[data-tree-card="${node.id}"]`);
      const parent = el.treeTiers.querySelector(`[data-tree-card="${requiredId}"]`);
      if (!child || !parent) continue;

      const c = child.getBoundingClientRect();
      const p = parent.getBoundingClientRect();

      const x1 = (p.left - container.left + p.width / 2) / treeScale;
      const y1 = (p.top - container.top + p.height / 2) / treeScale;
      const x2 = (c.left - container.left + c.width / 2) / treeScale;
      const y2 = (c.top - container.top + c.height / 2) / treeScale;

      // Leicht geschwungener Zweig zwischen den Knoten-Mittelpunkten.
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12;
      const my = (y1 + y2) / 2 + (x1 - x2) * 0.12;

      paths.push(`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
    }
  }

  el.treeBranches.setAttribute("width", String(container.width / treeScale));
  el.treeBranches.setAttribute("height", String(container.height / treeScale));
  el.treeBranches.innerHTML = paths
    .map((d) => `<path class="tree-branch" d="${d}"></path>`)
    .join("");
}

/** Scrollt den Baum beim Öffnen zur Wurzel des aktiven Layers in die Mitte. */
function centerTreeScroll(): void {
  const rootId = treeNodesForLayer(treeLayer)[0]?.id;
  const root = rootId
    ? el.treeTiers.querySelector(`[data-tree-card="${rootId}"]`)
    : null;
  if (!root) return;

  const rootRect = root.getBoundingClientRect();
  const areaRect = el.treeArea.getBoundingClientRect();

  el.treeArea.scrollLeft +=
    rootRect.left - areaRect.left - areaRect.width / 2 + rootRect.width / 2;
  el.treeArea.scrollTop +=
    rootRect.top - areaRect.top - areaRect.height / 2 + rootRect.height / 2;
}

// ---------- Tree-Zoom & Verschieben ----------

let treeScale = 1;
const TREE_ZOOM_MIN = 0.5;
const TREE_ZOOM_MAX = 1.8;
const TREE_ZOOM_STEP = 0.1;

el.treeArea.addEventListener(
  "wheel",
  (event) => {
    if (currentScreen !== "prestige") return;
    event.preventDefault();
    const direction = event.deltaY < 0 ? 1 : -1;
    setTreeScale(
      treeScale + direction * TREE_ZOOM_STEP,
      event.clientX,
      event.clientY,
    );
  },
  { passive: false },
);

/** Zoomt den Baum und hält den Punkt unter dem Cursor stabil. */
function setTreeScale(next: number, cursorX?: number, cursorY?: number): void {
  const clamped = Math.min(TREE_ZOOM_MAX, Math.max(TREE_ZOOM_MIN, next));
  if (Math.abs(clamped - treeScale) < 1e-6) return;

  const areaRect = el.treeArea.getBoundingClientRect();
  const vx = (cursorX ?? areaRect.left + areaRect.width / 2) - areaRect.left;
  const vy = (cursorY ?? areaRect.top + areaRect.height / 2) - areaRect.top;

  // Inhaltspunkt unter dem Cursor merken
  const cx = (el.treeArea.scrollLeft + vx) / treeScale;
  const cy = (el.treeArea.scrollTop + vy) / treeScale;

  treeScale = clamped;
  el.treeCanvas.style.setProperty("zoom", String(treeScale));
  el.treeZoom.textContent = `${Math.round(treeScale * 100)} %`;

  el.treeArea.scrollLeft = cx * treeScale - vx;
  el.treeArea.scrollTop = cy * treeScale - vy;

  drawTreeConnections();
}

// Linksklick halten und ziehen = verschieben
let treeDragging = false;
let treeDragStart = { x: 0, y: 0, scrollLeft: 0, scrollTop: 0 };

el.treeArea.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  if ((event.target as HTMLElement).closest("button")) return;

  treeDragging = true;
  treeDragStart = {
    x: event.clientX,
    y: event.clientY,
    scrollLeft: el.treeArea.scrollLeft,
    scrollTop: el.treeArea.scrollTop,
  };
  el.treeArea.classList.add("tree-graph__area--dragging");

  try {
    el.treeArea.setPointerCapture(event.pointerId);
  } catch {
    // Synthetische Events im Test haben keinen aktiven Pointer.
  }
});

el.treeArea.addEventListener("pointermove", (event) => {
  if (!treeDragging) return;
  el.treeArea.scrollLeft =
    treeDragStart.scrollLeft - (event.clientX - treeDragStart.x);
  el.treeArea.scrollTop =
    treeDragStart.scrollTop - (event.clientY - treeDragStart.y);
});

for (const type of ["pointerup", "pointercancel"] as const) {
  el.treeArea.addEventListener(type, () => {
    treeDragging = false;
    el.treeArea.classList.remove("tree-graph__area--dragging");
  });
}

el.adventurerList.innerHTML = state.adventurers
  .map(
    (a) => `
      <article class="adventurer-card">
        <button class="adventurer-card__buy" data-buy="${a.id}" type="button">
          <span class="adventurer-card__buy-label" data-buy-label="${a.id}">LEVEL UP</span>
          <span class="cost"><span class="coin">&#129689;</span> <span data-cost="${a.id}">0</span></span>
        </button>
        <div class="adventurer-card__info">
          <h3 class="adventurer-card__name">${a.name}</h3>
          <p class="adventurer-card__line">Lvl <b data-level="${a.id}">0</b></p>
          <p class="adventurer-card__line">${a.kind === "click" ? "Klick" : "DPS"} <b data-value="${a.id}">0</b></p>
          <p class="adventurer-card__line">Bonus <b data-milestone="${a.id}">×1</b></p>
        </div>
        <div class="adventurer-card__portrait">${PORTRAITS[a.id] ?? "\u{1F9D1}"}</div>
      </article>
    `,
  )
  .join("");

el.upgradeList.innerHTML = state.upgrades
  .map(
    (u) => `
      <article class="upgrade-card" data-upgrade-card="${u.id}">
        <div class="upgrade-card__info">
          <h3 class="upgrade-card__name">${u.name}</h3>
          <p class="upgrade-card__desc">${u.description}</p>
          <p class="upgrade-card__req" data-req="${u.id}"></p>
        </div>
        <button class="upgrade-card__buy" data-buy-upgrade="${u.id}" type="button">
          <span data-upgrade-label="${u.id}">KAUFEN</span>
          <span class="cost"><span class="coin">&#129689;</span> <span data-upgrade-cost="${u.id}">0</span></span>
        </button>
      </article>
    `,
  )
  .join("");

const TREE_CELL = { width: 240, height: 150 };
const TREE_NODE_SIZE = { width: 220, height: 130 };

const treePositions = Object.values(TREE_LAYOUT);
const treeBounds = {
  minX: Math.min(...treePositions.map((p) => p.x)),
  maxX: Math.max(...treePositions.map((p) => p.x)),
  minY: Math.min(...treePositions.map((p) => p.y)),
  maxY: Math.max(...treePositions.map((p) => p.y)),
};

el.treeCanvas.style.width = `${(treeBounds.maxX - treeBounds.minX + 1) * TREE_CELL.width}px`;
el.treeCanvas.style.height = `${(treeBounds.maxY - treeBounds.minY + 1) * TREE_CELL.height}px`;

const LAYER_ICONS: Record<TreeLayer, string> = {
  l1: "\u{1F52E}", // Mana
  l2: "\u{1F319}", // Erinnerungen
  l3: "\u{1F4D6}", // Grimoire
  l4: "\u{1F3DB}\uFE0F", // Vermächtnis
  l5: "\u{1F3C6}", // Ruhm
  l6: "\u{1F531}", // Mythos
};

let treeLayer: TreeLayer = "l1";

function treeNodesForLayer(layer: TreeLayer) {
  return TREE_NODES.filter((node) => node.layer === layer);
}

function renderTreeLayer(): void {
  el.treeTiers.innerHTML = treeNodesForLayer(treeLayer)
    .map((node) => {
      const pos = TREE_LAYOUT[node.id] ?? { x: 0, y: 0 };
      const left =
        (pos.x - treeBounds.minX) * TREE_CELL.width +
        (TREE_CELL.width - TREE_NODE_SIZE.width) / 2;
      const top =
        (pos.y - treeBounds.minY) * TREE_CELL.height +
        (TREE_CELL.height - TREE_NODE_SIZE.height) / 2;

      return `
        <article class="upgrade-card tree-node" data-tree-card="${node.id}" style="left:${left}px; top:${top}px">
          <div class="upgrade-card__info">
            <h3 class="upgrade-card__name">${node.name}</h3>
            <p class="upgrade-card__desc">${node.description}</p>
            <p class="upgrade-card__req" data-tree-req="${node.id}"></p>
          </div>
          <button class="upgrade-card__buy" data-buy-tree="${node.id}" type="button">
            <span data-tree-label="${node.id}">LERNEN</span>
            <span class="cost">${LAYER_ICONS[node.layer]} <span data-tree-cost="${node.id}">0</span></span>
          </button>
        </article>
      `;
    })
    .join("");
}

renderTreeLayer();

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  return `${Math.round(seconds / 3600)} h`;
}

function formatPlaytime(seconds: number): string {
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${secs} s`;
  return `${secs} s`;
}

el.expeditionList.innerHTML = EXPEDITIONS.map(
  (expedition) => `
    <article class="upgrade-card">
      <div class="upgrade-card__info">
        <h3 class="upgrade-card__name">${expedition.name}</h3>
        <p class="upgrade-card__desc">${expedition.description}</p>
        <p class="upgrade-card__req" data-exp-req="${expedition.id}">
          ${formatDuration(expedition.durationSeconds)}
        </p>
      </div>
      <button class="upgrade-card__buy" data-start-expedition="${expedition.id}" type="button">STARTEN</button>
    </article>
  `,
).join("");

el.materialList.innerHTML = MATERIALS.map(
  (material) => `
    <li class="material-list__entry" title="${materialSources(material.id)}">
      <span>${material.sprite} ${material.name}</span>
      <b data-material="${material.id}">0</b>
    </li>
  `,
).join("");

el.recipeList.innerHTML = RECIPES.map(
  (recipe) => `
    <article class="upgrade-card">
      <div class="upgrade-card__info">
        <h3 class="upgrade-card__name">${recipe.name}</h3>
        <p class="upgrade-card__desc">${recipe.description}</p>
        <p class="upgrade-card__req" data-recipe-req="${recipe.id}"></p>
      </div>
      <button class="upgrade-card__buy" data-craft="${recipe.id}" type="button">HERSTELLEN</button>
    </article>
  `,
).join("");

el.raidBossList.innerHTML = allRaidBosses()
  .map(
    (entry) => `
      <article class="upgrade-card">
        <div class="upgrade-card__info">
          <h3 class="upgrade-card__name">${entry.boss.sprite} ${entry.boss.name}</h3>
          <p class="upgrade-card__desc">${entry.areaName} · ${formatNumber(entry.boss.hp)} HP</p>
          <p class="upgrade-card__req" data-raid-lock="${entry.boss.id}"></p>
        </div>
        <button class="upgrade-card__buy" data-raid-start="${entry.boss.id}" type="button">KÄMPFEN</button>
      </article>
    `,
  )
  .join("");

const CITY_CELL = { width: 220, height: 130 };
const CITY_NODE_SIZE = { width: 200, height: 110 };

const cityPositions = Object.values(CITY_LAYOUT);
const cityBounds = {
  minX: Math.min(...cityPositions.map((p) => p.x)),
  maxX: Math.max(...cityPositions.map((p) => p.x)),
  minY: Math.min(...cityPositions.map((p) => p.y)),
  maxY: Math.max(...cityPositions.map((p) => p.y)),
};

el.cityTreeCanvas.style.width = `${(cityBounds.maxX - cityBounds.minX + 1) * CITY_CELL.width}px`;
el.cityTreeCanvas.style.height = `${(cityBounds.maxY - cityBounds.minY + 1) * CITY_CELL.height}px`;

interface CityCardEntry {
  id: string;
  name: string;
  description: string;
  levelable: boolean;
}

const CITY_CARDS: CityCardEntry[] = [
  ...CITY_TREE.map((node) => ({
    id: node.id,
    name: node.name,
    description: node.description,
    levelable: false,
  })),
  ...CITY_UPGRADES.map((upgrade) => ({
    id: upgrade.id,
    name: upgrade.name,
    description: upgrade.description,
    levelable: true,
  })),
];

el.cityTreeNodes.innerHTML = CITY_CARDS.map((entry) => {
  const pos = CITY_LAYOUT[entry.id] ?? { x: 0, y: 0 };
  const left =
    (pos.x - cityBounds.minX) * CITY_CELL.width +
    (CITY_CELL.width - CITY_NODE_SIZE.width) / 2;
  const top =
    (pos.y - cityBounds.minY) * CITY_CELL.height +
    (CITY_CELL.height - CITY_NODE_SIZE.height) / 2;

  return `
    <article class="upgrade-card tree-node" data-city-card="${entry.id}" style="left:${left}px; top:${top}px">
      <div class="upgrade-card__info">
        <h3 class="upgrade-card__name">${entry.name}</h3>
        <p class="upgrade-card__desc">${entry.description}</p>
        <p class="upgrade-card__req" data-city-req="${entry.id}"></p>
      </div>
      <button class="upgrade-card__buy" data-city-buy="${entry.id}" type="button">
        ${entry.levelable ? "FREISCHALTEN" : "LERNEN"}
      </button>
    </article>
  `;
}).join("");

// ---------- Stadt-Tree: Ansicht (Zoom, Pan, Zweige) ----------

let cityScale = 1;
const CITY_ZOOM_MIN = 0.5;
const CITY_ZOOM_MAX = 1.8;
const CITY_ZOOM_STEP = 0.1;

/** Verbindungen des Stadt-Trees (einmalige Knoten + levelbare Upgrades). */
function cityConnections(): { id: string; requires: string[] }[] {
  return [
    ...CITY_TREE.map((node) => ({ id: node.id, requires: node.requires })),
    ...CITY_UPGRADES.map((upgrade) => ({
      id: upgrade.id,
      requires: CITY_UPGRADE_REQUIRES[upgrade.id] ?? [],
    })),
  ];
}

function drawCityTreeBranches(): void {
  const container = el.cityTreeCanvas.getBoundingClientRect();
  if (container.width === 0 || container.height === 0) return; // Screen versteckt

  const paths: string[] = [];

  for (const node of cityConnections()) {
    for (const requiredId of node.requires) {
      const child = el.cityTreeNodes.querySelector(`[data-city-card="${node.id}"]`);
      const parent = el.cityTreeNodes.querySelector(`[data-city-card="${requiredId}"]`);
      if (!child || !parent) continue;

      const c = child.getBoundingClientRect();
      const p = parent.getBoundingClientRect();

      const x1 = (p.left - container.left + p.width / 2) / cityScale;
      const y1 = (p.top - container.top + p.height / 2) / cityScale;
      const x2 = (c.left - container.left + c.width / 2) / cityScale;
      const y2 = (c.top - container.top + c.height / 2) / cityScale;

      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12;
      const my = (y1 + y2) / 2 + (x1 - x2) * 0.12;

      paths.push(`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
    }
  }

  el.cityTreeBranches.setAttribute("width", String(container.width / cityScale));
  el.cityTreeBranches.setAttribute("height", String(container.height / cityScale));
  el.cityTreeBranches.innerHTML = paths
    .map((d) => `<path class="tree-branch" d="${d}"></path>`)
    .join("");
}

function centerCityTree(): void {
  const root = el.cityTreeNodes.querySelector('[data-city-card="city-root"]');
  if (!root) return;

  const rootRect = root.getBoundingClientRect();
  const areaRect = el.cityTreeArea.getBoundingClientRect();

  el.cityTreeArea.scrollLeft +=
    rootRect.left - areaRect.left - areaRect.width / 2 + rootRect.width / 2;
  el.cityTreeArea.scrollTop +=
    rootRect.top - areaRect.top - areaRect.height / 2 + rootRect.height / 2;
}

function setCityScale(next: number, cursorX?: number, cursorY?: number): void {
  const clamped = Math.min(CITY_ZOOM_MAX, Math.max(CITY_ZOOM_MIN, next));
  if (Math.abs(clamped - cityScale) < 1e-6) return;

  const areaRect = el.cityTreeArea.getBoundingClientRect();
  const vx = (cursorX ?? areaRect.left + areaRect.width / 2) - areaRect.left;
  const vy = (cursorY ?? areaRect.top + areaRect.height / 2) - areaRect.top;

  const cx = (el.cityTreeArea.scrollLeft + vx) / cityScale;
  const cy = (el.cityTreeArea.scrollTop + vy) / cityScale;

  cityScale = clamped;
  el.cityTreeCanvas.style.setProperty("zoom", String(cityScale));

  el.cityTreeArea.scrollLeft = cx * cityScale - vx;
  el.cityTreeArea.scrollTop = cy * cityScale - vy;

  drawCityTreeBranches();
}

el.cityTreeArea.addEventListener(
  "wheel",
  (event) => {
    if (el.cityTreeArea.offsetParent === null) return;
    event.preventDefault();
    const direction = event.deltaY < 0 ? 1 : -1;
    setCityScale(
      cityScale + direction * CITY_ZOOM_STEP,
      event.clientX,
      event.clientY,
    );
  },
  { passive: false },
);

let cityDragging = false;
let cityDragStart = { x: 0, y: 0, scrollLeft: 0, scrollTop: 0 };

el.cityTreeArea.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  if ((event.target as HTMLElement).closest("button")) return;

  cityDragging = true;
  cityDragStart = {
    x: event.clientX,
    y: event.clientY,
    scrollLeft: el.cityTreeArea.scrollLeft,
    scrollTop: el.cityTreeArea.scrollTop,
  };
  el.cityTreeArea.classList.add("tree-graph__area--dragging");

  try {
    el.cityTreeArea.setPointerCapture(event.pointerId);
  } catch {
    // Synthetische Events im Test haben keinen aktiven Pointer.
  }
});

el.cityTreeArea.addEventListener("pointermove", (event) => {
  if (!cityDragging) return;
  el.cityTreeArea.scrollLeft =
    cityDragStart.scrollLeft - (event.clientX - cityDragStart.x);
  el.cityTreeArea.scrollTop =
    cityDragStart.scrollTop - (event.clientY - cityDragStart.y);
});

for (const type of ["pointerup", "pointercancel"] as const) {
  el.cityTreeArea.addEventListener(type, () => {
    cityDragging = false;
    el.cityTreeArea.classList.remove("tree-graph__area--dragging");
  });
}

el.overallGrid.innerHTML = OVERALL_THEMES.map(
  (theme) => `
    <button class="theme-tile" data-overall-id="${theme.id}" type="button" title="${theme.description}">
      <span class="theme-tile__preview overall-preview--${theme.id}">
        <span class="theme-mini-bar"></span>
        <span class="theme-mini-panel"></span>
        <span class="theme-mini-chip"></span>
      </span>
      <span class="theme-tile__name">${theme.name}</span>
    </button>
  `,
).join("");

const ACHIEVEMENT_CATEGORIES = [...new Set(ACHIEVEMENTS.map((a) => a.category))];

el.offlineUpgradeList.innerHTML = OFFLINE_UPGRADES.map(
  (definition) => `
    <article class="upgrade-card">
      <div class="upgrade-card__info">
        <h3 class="upgrade-card__name">${definition.name} <span data-offline-level="${definition.id}"></span></h3>
        <p class="upgrade-card__desc">${definition.description}</p>
        <p class="upgrade-card__req" data-offline-cost="${definition.id}"></p>
      </div>
      <button class="upgrade-card__buy" data-buy-offline="${definition.id}" type="button">KAUFEN</button>
    </article>
  `,
).join("");

el.achievementGrid.innerHTML = ACHIEVEMENT_CATEGORIES.map(
  (category) => `
    <section class="settings__group achievement-category">
      <h3 class="settings__heading">${category}</h3>
      ${ACHIEVEMENTS.filter((achievement) => achievement.category === category)
        .map(
          (achievement) => `
            <article class="achievement-card" data-achievement-card="${achievement.id}">
              <span class="achievement-card__icon">${achievement.icon}</span>
              <div class="achievement-card__info">
                <h4 class="achievement-card__name">${achievement.name}</h4>
                <p class="achievement-card__desc">${achievement.description}</p>
                <div class="achievement-card__bar"><span data-achievement-fill="${achievement.id}"></span></div>
                <span class="achievement-card__progress" data-achievement-progress="${achievement.id}"></span>
              </div>
            </article>
          `,
        )
        .join("")}
    </section>
  `,
).join("");

el.styleGrid.innerHTML = STYLE_THEMES.map(
  (theme) => `
    <button class="theme-tile" data-style-id="${theme.id}" type="button">
      <span class="theme-tile__preview style-preview--${theme.id}">
        <span class="theme-mini-bar"></span>
        <span class="theme-mini-panel"></span>
        <span class="theme-mini-chip"></span>
      </span>
      <span class="theme-tile__name">${theme.name}</span>
    </button>
  `,
).join("");

el.fontGrid.innerHTML = FONT_THEMES.map(
  (font) => `
    <button class="theme-tile" data-font-id="${font.id}" type="button">
      <span class="theme-tile__preview font-preview font-preview--${font.id}">Aa</span>
      <span class="theme-tile__name">${font.name}</span>
    </button>
  `,
).join("");

el.battleThemeGrid.innerHTML = BATTLE_THEMES.map(
  (theme) => `
    <button class="theme-tile" data-battle-theme-id="${theme.id}" type="button">
      <span class="theme-tile__preview battle-preview battle-preview--${theme.id}">
        <span class="battle-mini-monster">👹</span>
      </span>
      <span class="theme-tile__name">${theme.name}</span>
    </button>
  `,
).join("");

function formatPassive(definition: HeroDefinition): string {
  const percent = Math.round((definition.passive.multiplier - 1) * 100);
  const label = STAT_LABELS[definition.passive.stat] ?? definition.passive.stat;
  return `+${percent} % ${label}`;
}

function formatSynergies(definition: HeroDefinition): string {
  return (definition.synergies ?? [])
    .map((synergy) => {
      const partner = HERO_DEFINITIONS.find((h) => h.id === synergy.withHeroId);
      const percent = Math.round((synergy.multiplier - 1) * 100);
      const label = STAT_LABELS[synergy.stat] ?? synergy.stat;
      return `Synergie mit ${partner?.name ?? synergy.withHeroId}: +${percent} % ${label}`;
    })
    .join(" · ");
}

el.heroList.innerHTML = HERO_DEFINITIONS.map(
  (definition) => `
    <article class="upgrade-card" data-hero-card="${definition.id}">
      <div class="upgrade-card__info">
        <h3 class="upgrade-card__name">${definition.sprite} ${definition.name}</h3>
        <p class="upgrade-card__desc">${definition.title} · ${RARITY_LABELS[heroRarity(definition.id)] ?? heroRarity(definition.id)} · Passiv: ${formatPassive(definition)}</p>
        <p class="upgrade-card__req">${formatSynergies(definition)}</p>
        ${definition.questHint ? `<p class="upgrade-card__req">${definition.questHint}</p>` : ""}
        <div class="ability-list">
          ${definition.abilities
            .map(
              (ability) => `
                <button class="toggle" data-cast="${ability.id}" type="button" title="${ability.description}">
                  ${ability.name}
                </button>
              `,
            )
            .join("")}
        </div>
      </div>
      <button class="upgrade-card__buy" data-hero-action="${definition.id}" type="button">REKRUTIEREN</button>
    </article>
  `,
).join("");

el.adventurerList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-buy]");
  if (!button) return;
  const id = button.dataset.buy;
  const adventurer = state.adventurers.find((a) => a.id === id);
  if (adventurer) {
    const bought = buyAdventurerLevels(
      state,
      adventurer.id,
      plannedLevels(state, adventurer, buyAmount),
    );
    if (bought) playSfx("buy");
  }
  render();
});

el.buyOptions.addEventListener("click", (event) => {
  const option = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-buy-amount]");
  if (!option) return;

  playSfx("ui");
  const raw = option.dataset.buyAmount ?? "1";
  buyAmount = raw === "max" ? "max" : Number(raw);

  for (const other of el.buyOptions.querySelectorAll<HTMLButtonElement>("[data-buy-amount]")) {
    other.classList.toggle("buy-option--active", other === option);
  }
  render();
});

el.treeTabs.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-tree-layer]");
  if (!button) return;

  const layer = button.dataset.treeLayer as TreeLayer | undefined;
  if (!layer) return;

  playSfx("ui");
  treeLayer = layer;
  for (const other of el.treeTabs.querySelectorAll<HTMLButtonElement>("[data-tree-layer]")) {
    other.classList.toggle("buy-option--active", other === button);
  }

  renderTreeLayer();
  drawTreeConnections();
  centerTreeScroll();
});

el.expeditionList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-start-expedition]");
  if (!button) return;
  const id = button.dataset.startExpedition;
  if (id) startExpedition(state, id);
  render();
});

el.activeExpeditions.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-collect-expedition]");
  if (!button) return;
  const index = Number(button.dataset.collectExpedition ?? -1);
  if (index >= 0 && collectExpedition(state, index)) playSfx("collect");
  render();
});

el.recipeList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-craft]");
  if (!button) return;
  const id = button.dataset.craft;
  if (id && craft(state, id)) {
    const recipe = RECIPES.find((entry) => entry.id === id);
    playForgeAnimation(recipe?.name ?? "Artefakt");
    playSfx("buy");
  }
  render();
});

el.raidBossList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-raid-start]");
  if (!button) return;
  const id = button.dataset.raidStart;
  if (!id) return;
  if (startRaid(state, id, el.raidDifficulty.value as RaidDifficulty)) playSfx("boss");
  render();
});

el.travelBtn.addEventListener("click", () => {
  if (!canTravelToNextCity(state)) return;
  const confirmed = window.confirm(
    "Weiterreisen? Alle Prestige-Layer werden zurückgesetzt.",
  );
  if (!confirmed) return;

  if (travelToNextCity(state)) playSfx("travel");
  render();
});

el.cityTreeNodes.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-city-buy]");
  if (!button) return;
  const id = button.dataset.cityBuy;
  if (!id) return;

  if (CITY_UPGRADES.some((upgrade) => upgrade.id === id)) {
    buyCityUpgrade(state, id);
  } else {
    buyCityTreeNode(state, id);
  }

  render();
  drawCityTreeBranches();
});

el.offlineUpgradeList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-buy-offline]");
  if (!button) return;
  const id = button.dataset.buyOffline;
  if (id && buyOfflineUpgrade(state, id)) playSfx("buy");
  render();
});

el.upgradeList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-buy-upgrade]");
  if (!button) return;
  const id = button.dataset.buyUpgrade;
  if (id && buyUpgrade(state, id)) playSfx("buy");
  render();
});

el.treeTiers.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-buy-tree]");
  if (!button) return;
  const id = button.dataset.buyTree;
  if (id && buyTreeNode(state, id)) playSfx("buy");
  render();
  // Kartenhöhen können sich ändern → Zweige neu zeichnen.
  drawTreeConnections();
});

el.prestigeBtn.addEventListener("click", () => {
  const amount = manaGain(state);
  if (amount < 1 || !window.confirm(`Wiedergeburt für +${formatNumber(amount)} Mana? Der aktuelle Run wird zurückgesetzt.`)) return;
  prestige(state);
  render();
});

el.ascendBtn.addEventListener("click", () => {
  const amount = memoryGain(state);
  if (amount < 1 || !window.confirm(`Aufstieg für +${formatNumber(amount)} Erinnerungen? Mana und L1-Tree werden zurückgesetzt.`)) return;
  ascend(state);
  render();
});

el.transcendBtn.addEventListener("click", () => {
  const amount = grimoireGain(state);
  if (amount < 1 || !window.confirm(`Transzendenz für +${formatNumber(amount)} Grimoire? L1 und L2 werden zurückgesetzt.`)) return;
  transcend(state);
  render();
});

el.legacyBtn.addEventListener("click", () => {
  const amount = legacyGain(state);
  if (amount < 1 || !window.confirm(`Vermächtnis antreten für +${formatNumber(amount)}? L1–L3 werden zurückgesetzt.`)) return;
  claimLegacy(state);
  render();
});

el.gloryBtn.addEventListener("click", () => {
  const amount = gloryGain(state);
  if (amount < 1 || !window.confirm(`Ruhm ernten für +${formatNumber(amount)}? L1–L4 werden zurückgesetzt.`)) return;
  claimGlory(state);
  render();
});

el.mythBtn.addEventListener("click", () => {
  const amount = mythGain(state);
  if (amount < 1 || !window.confirm(`Mythos ernten für +${formatNumber(amount)}? L1–L5 werden zurückgesetzt.`)) return;
  claimMyth(state);
  render();
});

el.artifactList.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;

  const fuseButton = target.closest<HTMLButtonElement>("[data-fuse]");
  if (fuseButton) {
    const id = fuseButton.dataset.fuse;
    if (id) fuseArtifact(state, id);
    render();
    return;
  }

  const button = target.closest<HTMLButtonElement>("[data-artifact-toggle]");
  if (!button) return;

  const id = button.dataset.artifactToggle;
  if (!id) return;

  const instance = state.artifacts.find((a) => a.id === id);
  if (!instance) return;

  if (instance.equipped) {
    unequipArtifact(state, id);
  } else {
    equipArtifact(state, id);
  }

  render();
});

let lastPulls: { name: string; rarity: ArtifactRarity }[] = [];

const doPull = (count: number): void => {
  const drops = pullArtifacts(state, count);
  if (drops) {
    lastPulls = drops.map((drop) => ({ name: drop.name, rarity: drop.rarity }));
    const best = drops.reduce((top, drop) =>
      RARITY_ORDER.indexOf(drop.rarity) > RARITY_ORDER.indexOf(top.rarity) ? drop : top,
    );
    playChestAnimation(best, drops.length);
  }
  render();
};

el.pull1.addEventListener("click", () => doPull(1));
el.pull10.addEventListener("click", () => doPull(10));

el.modeToggle.addEventListener("click", () => {
  state.autoProgress = state.autoProgress === "advance" ? "repeat" : "advance";
  maybeSpawnBoss(state);
  render();
});

el.bossRetryToggle.addEventListener("click", () => {
  state.bossAutoRetry = !state.bossAutoRetry;
  render();
});

// Gleiche Auto-Optionen direkt im Kampfbereich
el.autoplayModeBtn.addEventListener("click", () => {
  state.autoProgress = state.autoProgress === "advance" ? "repeat" : "advance";
  maybeSpawnBoss(state);
  render();
});

el.autoplayBossBtn.addEventListener("click", () => {
  state.bossAutoRetry = !state.bossAutoRetry;
  render();
});

/** Button-Aktion beim Gedrückt-Halten wiederholen (z. B. Zonen-Pfeile). */
function bindHoldRepeat(button: HTMLButtonElement, action: () => void): void {
  let delayTimer: number | null = null;
  let repeatTimer: number | null = null;
  let suppressClick = false;

  const stop = (): void => {
    if (delayTimer !== null) window.clearTimeout(delayTimer);
    if (repeatTimer !== null) window.clearInterval(repeatTimer);
    delayTimer = null;
    repeatTimer = null;
  };

  button.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    suppressClick = true;
    action();
    delayTimer = window.setTimeout(() => {
      repeatTimer = window.setInterval(action, 70);
    }, 350);
  });

  for (const type of ["pointerup", "pointerleave", "pointercancel"] as const) {
    button.addEventListener(type, stop);
  }
  window.addEventListener("blur", stop);

  button.addEventListener("click", () => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    action();
  });
}

bindHoldRepeat(el.zonePrev, () => {
  changeZone(state, -1);
  render();
});

bindHoldRepeat(el.zoneNext, () => {
  changeZone(state, 1);
  render();
});

el.musicVolume.value = state.volumes.music.toString();
el.sfxVolume.value = state.volumes.sfx.toString();
el.numberFormat.value = state.numberFormat;
setNumberFormat(state.numberFormat);
setVolumes(state.volumes.music, state.volumes.sfx);

// Musik erst nach der ersten Interaktion starten (Browser-Autoplay-Regel)
document.addEventListener("pointerdown", () => startMusic(), { once: true });

el.musicVolume.addEventListener("input", () => {
  state.volumes.music = Number(el.musicVolume.value);
  setVolumes(state.volumes.music, state.volumes.sfx);
});

el.sfxVolume.addEventListener("input", () => {
  state.volumes.sfx = Number(el.sfxVolume.value);
  setVolumes(state.volumes.music, state.volumes.sfx);
});

el.numberFormat.addEventListener("change", () => {
  state.numberFormat = el.numberFormat.value as NumberFormat;
  setNumberFormat(state.numberFormat);
  render();
});

// Texturen für Kampfbereich (Stein) und Holz-UI
document.documentElement.style.setProperty("--stone-texture", createStoneTexture());
document.documentElement.style.setProperty("--wood-texture", createWoodTexture());

// Designs anwenden (auch beim Start)
applyThemes();

/** Alle Design-Einstellungen (Farbe, Stil, Schrift, Kampfbereich) anwenden. */
function applyThemes(): void {
  const custom = state.themeColor === "custom";
  document.body.dataset.color = custom ? "classic" : state.themeColor;

  if (custom) {
    document.body.style.setProperty("--gold", `hsl(${state.customHue}, 70%, 60%)`);
    document.body.style.setProperty("--gold-dark", `hsl(${state.customHue}, 55%, 35%)`);
  } else {
    document.body.style.removeProperty("--gold");
    document.body.style.removeProperty("--gold-dark");
  }

  document.body.dataset.style = state.themeStyle;
  document.body.dataset.font = state.themeFont;
  document.body.dataset.battleTheme = state.battleTheme;
  document.body.style.setProperty("--battle-hue", String(state.battleHue));

  if (state.overallTheme) {
    document.body.dataset.overall = state.overallTheme;
  } else {
    document.body.removeAttribute("data-overall");
  }
}

/** Gesamt-Design anwenden: setzt alle Einzeloptionen auf einmal. */
function applyOverallTheme(theme: OverallThemeDefinition): void {
  state.overallTheme = theme.id;
  state.themeColor = theme.themeColor;
  state.themeStyle = theme.themeStyle;
  state.themeFont = theme.themeFont;
  state.battleTheme = theme.battleTheme;

  applyThemes();
}

el.styleGrid.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-style-id]");
  if (!button) return;

  const id = button.dataset.styleId;
  if (!id) return;

  state.themeStyle = id;
  state.overallTheme = null;
  applyThemes();
  render();
});

el.fontGrid.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-font-id]");
  if (!button) return;

  const id = button.dataset.fontId;
  if (!id) return;

  state.themeFont = id;
  state.overallTheme = null;
  applyThemes();
  render();
});

// Farbfelder: klicken oder gedrückt halten und ziehen
let pickerDragging = false;

function setupColorPicker(
  picker: HTMLElement,
  onPick: (ratio: number) => void,
): void {
  const pickAt = (event: PointerEvent): void => {
    const rect = picker.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    onPick(ratio);
  };

  picker.addEventListener("pointerdown", (event) => {
    pickerDragging = true;
    try {
      picker.setPointerCapture(event.pointerId);
    } catch {
      // Synthetische Events im Test haben keinen aktiven Pointer.
    }
    pickAt(event);
  });

  picker.addEventListener("pointermove", (event) => {
    if (!pickerDragging) return;
    pickAt(event);
  });

  for (const type of ["pointerup", "pointercancel"] as const) {
    picker.addEventListener(type, () => {
      pickerDragging = false;
    });
  }
}

setupColorPicker(el.colorPicker, (ratio) => {
  state.themeColor = "custom";
  state.customHue = Math.round(ratio * 359);
  state.overallTheme = null;
  applyThemes();
  render();
});

setupColorPicker(el.battleColorPicker, (ratio) => {
  state.battleHue = Math.round(ratio * 359);
  state.overallTheme = null;
  applyThemes();
  render();
});

el.overallGrid.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-overall-id]");
  if (!button) return;

  const id = button.dataset.overallId;
  const theme = OVERALL_THEMES.find((entry) => entry.id === id);
  if (!theme) return;

  applyOverallTheme(theme);
  render();
});

el.battleThemeGrid.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-battle-theme-id]");
  if (!button) return;

  const id = button.dataset.battleThemeId;
  if (!id) return;

  state.battleTheme = id;
  state.overallTheme = null;
  document.body.dataset.battleTheme = id;
  render();
});

el.heroList.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;

  const castButton = target.closest<HTMLButtonElement>("[data-cast]");
  if (castButton) {
    const id = castButton.dataset.cast;
    if (id) castAbility(state, id);
    render();
    return;
  }

  const actionButton = target.closest<HTMLButtonElement>("[data-hero-action]");
  if (!actionButton) return;

  const id = actionButton.dataset.heroAction;
  if (!id) return;

  const hero = state.heroes.find((h) => h.id === id);
  if (!hero) return;

  if (!hero.owned) {
    if (recruitHero(state, id)) playSfx("buy");
  } else if (hero.equipped) {
    unequipHero(state, id);
  } else {
    equipHero(state, id);
  }

  render();
});

el.buyTicket.addEventListener("click", () => {
  buyHeroTicket(state);
  render();
});

el.pullHero.addEventListener("click", () => {
  pullRandomHero(state);
  render();
});

el.battleHeroList.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-cast]");
  if (!button) return;
  const id = button.dataset.cast;
  if (id) castAbility(state, id);
  render();
});

el.shakeToggle.addEventListener("click", () => {
  state.effects.screenShake = !state.effects.screenShake;
  render();
});

el.critEffectsToggle.addEventListener("click", () => {
  state.effects.crit = !state.effects.crit;
  render();
});

el.exportSave.addEventListener("click", () => {
  const raw = serializeGame(state);
  el.importSave.value = raw;

  const blob = new Blob([raw], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "idle-hero-clicker-save.json";
  link.click();
  URL.revokeObjectURL(url);
});

el.importSaveBtn.addEventListener("click", () => {
  const raw = el.importSave.value.trim();
  if (!raw) return;

  if (!deserializeGame(raw)) {
    el.importSave.value = "";
    el.importSave.placeholder = "Ungültiger Spielstand – bitte erneut einfügen.";
    return;
  }

  storeSave(raw, activeStorage);
  const session = getStoredSession(localStorage);
  if (session) void pushServerSave(session, raw, fetch, apiOrigin(), true);
  location.reload();
});

el.resetSave.addEventListener("click", () => {
  const confirmed = window.confirm(
    "Spielstand wirklich zurücksetzen? Backups werden ebenfalls gelöscht.",
  );
  if (!confirmed) return;

  clearSaves(activeStorage);
  location.reload();
});

const GAME_VERSION = "0.1.0";

const FEEDBACK_API: string =
  import.meta.env.VITE_FEEDBACK_API ?? "http://localhost:3210/api/feedback";

async function sendFeedback(
  text: string,
  meta: Record<string, string>,
): Promise<boolean> {
  try {
    const response = await fetch(FEEDBACK_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, meta }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Fallback, wenn der Server nicht erreichbar ist. */
function downloadFeedbackFile(text: string, meta: Record<string, string>): void {
  const lines = [
    "Feedback zu Idle Hero Clicker",
    ...Object.entries(meta).map(([key, value]) => `${key}: ${value}`),
    "",
    "Feedback:",
    text || "(kein Text)",
  ];

  const timestamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  const blob = new Blob([lines.join("\r\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `feedback-${timestamp}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

el.feedbackSend.addEventListener("click", () => {
  const text = el.feedbackText.value.trim();
  const meta = {
    Version: GAME_VERSION,
    Gebiet: `${areaForZone(state.zone).name} (Zone ${state.zone})`,
    Gold: formatNumber(state.gold),
    DPS: formatNumber(totalDps(state)),
    Spielzeit: formatPlaytime(state.stats.playtimeSeconds),
  };

  el.feedbackStatus.textContent = "Wird gesendet …";

  void sendFeedback(text, meta).then((ok) => {
    if (ok) {
      el.feedbackStatus.textContent = "Feedback gesendet – danke!";
      el.feedbackText.value = "";
      return;
    }

    downloadFeedbackFile(text, meta);
    el.feedbackStatus.textContent =
      "Server nicht erreichbar – Feedback als TXT-Datei gespeichert.";
    el.feedbackText.value = "";
  });
});

// ---------- Tutorials ----------

let activeTutorial: TutorialDefinition | null = null;

function checkTutorials(): void {
  if (activeTutorial) return;

  const next = pendingTutorials(state)[0];
  if (!next) return;

  activeTutorial = next;
  state.seenTutorials.push(next.id);

  el.tutorialTitle.textContent = next.title;
  el.tutorialText.textContent = next.text;
  el.tutorialOverlay.classList.remove("hidden");
}

el.tutorialNext.addEventListener("click", () => {
  activeTutorial = null;
  el.tutorialOverlay.classList.add("hidden");
  checkTutorials();
});

el.monster.addEventListener("pointerdown", () => {
  if (timeFrozen) return;

  const { amount, crit } = rollClickDamage(state);
  playSfx(crit ? "crit" : "click");

  if (state.raid.boss) {
    damageRaidBoss(state, amount);
  } else {
    damageTarget(state, amount);
  }

  el.monster.animate(
    crit
      ? [
          { transform: "translateX(0) scale(1)" },
          { transform: "translateX(6px) scale(0.96)", filter: "brightness(1.8) saturate(1.5)" },
          { transform: "translateX(0) scale(1)" },
        ]
      : [
          { transform: "translateX(0)" },
          { transform: "translateX(4px) scale(0.99)", filter: "brightness(1.4)" },
          { transform: "translateX(0)" },
        ],
    { duration: crit ? 180 : 120, easing: "ease-out" },
  );

  if (crit) {
    if (state.effects.crit) {
      el.critPopup.textContent = `KRIT! ${formatNumber(amount)}`;
      el.critPopup.classList.remove("crit-popup--show");
      void el.critPopup.offsetWidth; // Animation neu starten
      el.critPopup.classList.add("crit-popup--show");

      el.critBurst.classList.remove("crit-burst--show");
      void el.critBurst.offsetWidth;
      el.critBurst.classList.add("crit-burst--show");
    }

    if (state.effects.screenShake) {
      // Kleiner Screen-Shake im Kampfbereich
      el.battle.animate(
        [
          { transform: "translate(0, 0)" },
          { transform: "translate(-6px, 2px)" },
          { transform: "translate(5px, -3px)" },
          { transform: "translate(-4px, 1px)" },
          { transform: "translate(3px, -1px)" },
          { transform: "translate(0, 0)" },
        ],
        { duration: 250, easing: "ease-out" },
      );
    }
  }

  render();
});

// Auto-Save: alle 15 s, beim Tab-Wechsel und beim Schließen.
const AUTO_SAVE_INTERVAL_MS = 15000;
let lastAutoSave = Date.now();

window.addEventListener("beforeunload", () => {
  state.lastSeenAt = Date.now();
  saveGame(state, activeStorage);
  pushSaveToServer(true);
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden") return;
  state.lastSeenAt = Date.now();
  saveGame(state, activeStorage);
  pushSaveToServer(true);
});

startTick((delta) => {
  if (!timeFrozen) {
    state.stats.playtimeSeconds += delta;
    tickCombat(state, delta);
    tickRaid(state, delta);
    tickHeroes(state, delta);

    const newAchievements = checkAchievements(state);
    if (newAchievements.length > 0) showAchievementToast(newAchievements[0]);

    if (state.raid.boss) {
      damageRaidBoss(state, totalDps(state) * delta);
    } else {
      runAutoClicker(state, delta);
      damageTarget(state, totalDps(state) * delta);
    }

    if (Date.now() - lastAutoSave >= AUTO_SAVE_INTERVAL_MS) {
      lastAutoSave = Date.now();
      state.lastSeenAt = Date.now();
      saveGame(state, activeStorage);
      pushSaveToServer();
    }
  }

  render();
  checkTutorials();
});

/** Monster-Sprite setzen (passende Emojis aus den Daten). */
function setMonsterSprite(name: string): void {
  el.monsterSprite.textContent = MONSTER_SPRITES[name] ?? "\u{1F479}";
}

function render(): void {
  el.zone.textContent = state.zone.toString();
  el.zoneLabel.textContent = state.zone.toString();
  el.areaLabel.textContent = areaForZone(state.zone).name;
  el.zoneProgress.textContent = `${state.monstersInZone} / ${MONSTERS_PER_ZONE}`;
  el.zonePrev.disabled = state.zone <= 1;
  el.zoneNext.disabled = state.zone >= state.maxZone;
  el.gold.textContent = formatNumber(state.gold);
  el.dps.textContent = formatNumber(totalDps(state));
  el.click.textContent = formatNumber(clickDamage(state));
  const cps = autoClickerCps(state);
  el.cps.textContent = formatNumber(cps);

  // Gebiets-Kennung für gebietsabhängige Styles
  el.monster.dataset.area = areaForZone(state.zone).id;

  if (state.raid.boss) {
    const raidBoss = state.raid.boss;
    setMonsterSprite(raidBoss.name);
    el.monsterName.textContent = `Raid: ${raidBoss.name}`;
    el.monsterHp.textContent = `${formatNumber(raidBoss.hp)} / ${formatNumber(raidBoss.maxHp)}`;
    el.hpFill.style.width = `${(raidBoss.hp / raidBoss.maxHp) * 100}%`;
    el.hpFill.classList.add("hpbar__fill--boss");
    el.timerWrap.classList.remove("hidden");
    el.timerFill.style.width = `${Math.max(0, (state.raid.timeLeft / RAID_TIMER_SECONDS) * 100)}%`;
    el.bossTimerText.textContent = `${Math.max(0, state.raid.timeLeft).toFixed(1)} s`;
    el.battleHint.textContent = "Raid-Boss! Greife an, bevor die Zeit abläuft!";
  } else if (state.boss) {
    const boss = state.boss;
    setMonsterSprite(boss.monster.name);
    el.monsterName.textContent = `Boss: ${boss.monster.name}`;
    el.monsterHp.textContent = `${formatNumber(boss.monster.hp)} / ${formatNumber(boss.monster.maxHp)}`;
    el.hpFill.style.width = `${(boss.monster.hp / boss.monster.maxHp) * 100}%`;
    el.hpFill.classList.add("hpbar__fill--boss");
    el.timerWrap.classList.remove("hidden");
    el.timerFill.style.width = `${Math.max(0, (boss.timeLeft / BOSS_TIMER_SECONDS) * 100)}%`;
    el.bossTimerText.textContent = `${Math.max(0, boss.timeLeft).toFixed(1)} s`;
    el.battleHint.textContent = "Besiege den Boss, bevor die Zeit abläuft!";
  } else {
    const monster = state.monster;
    setMonsterSprite(monster.name);
    el.monsterName.textContent = monster.name;
    el.monsterHp.textContent = `${formatNumber(monster.hp)} / ${formatNumber(monster.maxHp)}`;
    el.hpFill.style.width = `${(monster.hp / monster.maxHp) * 100}%`;
    el.hpFill.classList.remove("hpbar__fill--boss");
    el.timerWrap.classList.add("hidden");
    el.bossTimerText.textContent =
      state.bossCooldown > 0 ? `Boss-Retry in ${state.bossCooldown.toFixed(1)} s` : "";
    el.battleHint.textContent = "Klicke auf das Monster, um anzugreifen.";
  }

  el.modeToggle.textContent = `Fortschritt: ${state.autoProgress === "advance" ? "Vorwärts" : "Wiederholen"}`;
  el.bossRetryToggle.textContent = `Boss-Retry: ${state.bossAutoRetry ? "An" : "Aus"}`;
  el.bossRetryToggle.classList.toggle("toggle--active", state.bossAutoRetry);

  el.shakeToggle.textContent = `Screen-Shake: ${state.effects.screenShake ? "An" : "Aus"}`;
  el.shakeToggle.classList.toggle("toggle--active", state.effects.screenShake);
  el.critEffectsToggle.textContent = `Krit-Effekte: ${state.effects.crit ? "An" : "Aus"}`;
  el.critEffectsToggle.classList.toggle("toggle--active", state.effects.crit);

  for (const a of state.adventurers) {
    const level = el.adventurerList.querySelector(`[data-level="${a.id}"]`);
    const value = el.adventurerList.querySelector(`[data-value="${a.id}"]`);
    const milestone = el.adventurerList.querySelector(`[data-milestone="${a.id}"]`);
    const cost = el.adventurerList.querySelector(`[data-cost="${a.id}"]`);
    const buyLabel = el.adventurerList.querySelector(`[data-buy-label="${a.id}"]`);
    const buy = el.adventurerList.querySelector<HTMLButtonElement>(`[data-buy="${a.id}"]`);

    const levels = plannedLevels(state, a, buyAmount);
    const totalCost = adventurerCostForLevels(a, levels);

    if (level) level.textContent = a.level.toString();
    if (buyLabel) {
      const base = a.level === 0 ? "REKRUTIEREN" : "LEVEL UP";
      buyLabel.textContent = levels === 1 ? base : `${base} ×${levels}`;
    }
    if (value) value.textContent = formatNumber(adventurerValue(a));
    if (milestone) {
      const mult = adventurerMilestoneMultiplier(a);
      milestone.textContent = mult < 10 ? `×${mult}` : `×${formatNumber(mult)}`;
    }
    if (cost) cost.textContent = formatNumber(totalCost);
    if (buy) buy.disabled = state.gold < totalCost;
  }

  for (const u of state.upgrades) {
    const card = el.upgradeList.querySelector(`[data-upgrade-card="${u.id}"]`);
    const buy = el.upgradeList.querySelector<HTMLButtonElement>(`[data-buy-upgrade="${u.id}"]`);
    const label = el.upgradeList.querySelector(`[data-upgrade-label="${u.id}"]`);
    const cost = el.upgradeList.querySelector(`[data-upgrade-cost="${u.id}"]`);
    const req = el.upgradeList.querySelector(`[data-req="${u.id}"]`);
    const unlocked = isUpgradeUnlocked(state, u);

    card?.classList.toggle("upgrade-card--locked", !unlocked && !u.purchased);
    card?.classList.toggle("upgrade-card--purchased", u.purchased);
    if (label) label.textContent = u.purchased ? "GEKAUFT" : "KAUFEN";
    if (cost) cost.textContent = formatNumber(u.cost);
    if (req) {
      req.textContent = u.purchased
        ? ""
        : unlocked
          ? "Freigeschaltet"
          : upgradeRequirementLabel(state, u);
    }
    if (buy) buy.disabled = u.purchased || !unlocked || state.gold < u.cost;
  }

  // Prestige
  const gain = manaGain(state);
  el.manaChip.classList.toggle(
    "hidden",
    state.mana === 0 &&
      state.trees.l1.length + state.trees.l2.length + state.trees.l3.length === 0,
  );
  el.manaTop.textContent = formatNumber(state.mana);
  el.mana.textContent = formatNumber(state.mana);
  el.shardChip.classList.toggle("hidden", state.shards === 0);
  el.shards.textContent = formatNumber(state.shards);
  el.manaGain.textContent = formatNumber(gain);
  el.prestigeBtn.textContent = `Wiedergeburt (+${formatNumber(gain)} Mana)`;
  el.prestigeBtn.disabled = !canPrestige(state);

  const memGain = memoryGain(state);
  el.memories.textContent = formatNumber(state.memories);
  el.memoryGain.textContent = formatNumber(memGain);
  el.ascendBtn.textContent = `Aufstieg (+${formatNumber(memGain)} Erinnerungen)`;
  el.ascendBtn.disabled = !canAscend(state);

  const grimGain = grimoireGain(state);
  el.grimoire.textContent = formatNumber(state.grimoire);
  el.grimoireGain.textContent = formatNumber(grimGain);
  el.transcendBtn.textContent = `Transzendenz (+${formatNumber(grimGain)} Grimoire)`;
  el.transcendBtn.disabled = !canTranscend(state);

  const legGain = legacyGain(state);
  el.legacy.textContent = formatNumber(state.legacy);
  el.legacyGain.textContent = formatNumber(legGain);
  el.legacyBtn.textContent = `Vermächtnis antreten (+${formatNumber(legGain)})`;
  el.legacyBtn.disabled = !canClaimLegacy(state);

  const glGain = gloryGain(state);
  el.glory.textContent = formatNumber(state.glory);
  el.gloryGain.textContent = formatNumber(glGain);
  el.gloryBtn.textContent = `Ruhm ernten (+${formatNumber(glGain)})`;
  el.gloryBtn.disabled = !canClaimGlory(state);

  const myGain = mythGain(state);
  el.myth.textContent = formatNumber(state.myth);
  el.mythGain.textContent = formatNumber(myGain);
  el.mythBtn.textContent = `Mythos ernten (+${formatNumber(myGain)})`;
  el.mythBtn.disabled = !canClaimMyth(state);

  for (const node of treeNodesForLayer(treeLayer)) {
    const card = el.treeTiers.querySelector(`[data-tree-card="${node.id}"]`);
    const buy = el.treeTiers.querySelector<HTMLButtonElement>(`[data-buy-tree="${node.id}"]`);
    const label = el.treeTiers.querySelector(`[data-tree-label="${node.id}"]`);
    const req = el.treeTiers.querySelector(`[data-tree-req="${node.id}"]`);
    const cost = el.treeTiers.querySelector(`[data-tree-cost="${node.id}"]`);
    const learned = state.trees[node.layer].includes(node.id);
    const available = isTreeNodeAvailable(state, node);

    card?.classList.toggle("upgrade-card--locked", !learned && !available);
    card?.classList.toggle("upgrade-card--purchased", learned);
    if (label) label.textContent = learned ? "GELERNT" : "LERNEN";
    if (cost) cost.textContent = formatNumber(node.cost);
    if (req) {
      if (learned) {
        req.textContent = "";
      } else if ((node.minCity ?? 0) > state.cityIndex) {
        req.textContent = `Ab Stadt ${node.minCity}`;
      } else {
        req.textContent = available
          ? "Verfügbar"
          : `Benötigt: ${node.requires
              .map((id) => TREE_NODES.find((n) => n.id === id)?.name ?? id)
              .join(", ")}`;
      }
    }
    if (buy) buy.disabled = learned || !available || layerCurrency(state, node.layer) < node.cost;
  }

  renderArtifacts();
  renderGuild();
  renderWorkshop();
  renderRaid();
  renderStats();
  renderThemes();
  renderAchievements();
  renderHeroes();
  renderBattleHeroes();
  renderCity();
  renderDream();
  renderDaily();
  renderProfile();
  renderAutoplay();

  if (devbar) devbar.classList.toggle("hidden", !state.devTools);
  el.devToggle.textContent = state.devTools ? "Deaktivieren" : "Aktivieren";
}

const RARITY_ORDER: string[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythic",
  "mysterious",
];

let artifactSignature = "";

/** Gefilterte & sortierte Artefakt-Liste. */
function sortedArtifacts(): ArtifactInstance[] {
  const filtered = state.artifacts.filter((instance) => {
    const definition = ARTIFACTS.find((d) => d.id === instance.id);
    if (!definition) return false;
    if (
      artifactFilterStat !== "all" &&
      !definition.effects.some((effect) => effect.stat === artifactFilterStat)
    ) {
      return false;
    }
    if (artifactFilterRarity !== "all" && definition.rarity !== artifactFilterRarity) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    const defA = ARTIFACTS.find((d) => d.id === a.id);
    const defB = ARTIFACTS.find((d) => d.id === b.id);
    if (!defA || !defB) return 0;

    switch (artifactSort) {
      case "copies":
        return b.copies - a.copies;
      case "rarity":
        return RARITY_ORDER.indexOf(defB.rarity) - RARITY_ORDER.indexOf(defA.rarity);
      case "stat":
        return (defA.effects[0]?.stat ?? "").localeCompare(defB.effects[0]?.stat ?? "");
    }
  });
}

function renderArtifacts(): void {
  const equipped = state.artifacts.filter((a) => a.equipped);

  el.artifactSlots.textContent = `${equipped.length} / ${state.artifactSlots + artifactSlotBonus(state)}`;
  el.equippedSummary.textContent =
    equipped.length === 0
      ? "–"
      : equipped
          .map((a) => ARTIFACTS.find((d) => d.id === a.id)?.name ?? a.id)
          .join(", ");
  el.pityLegendary.textContent = `${state.pity.legendary} / ${HARD_PITY.legendary}`;
  el.pityMythic.textContent = `${state.pity.mythic} / ${HARD_PITY.mythic}`;
  el.lastDrop.textContent = state.lastDrop ?? "–";
  el.pull1.disabled = state.shards < ARTIFACT_PULL_COST;
  el.pull10.disabled = state.shards < ARTIFACT_PULL_COST * 10;
  el.lastPulls.innerHTML =
    lastPulls.length > 0
      ? lastPulls
          .map(
            (pull) =>
              `<span class="pull-result pull-result--${pull.rarity}">${pull.name}</span>`,
          )
          .join(", ")
      : "–";

  // Fusion-Buttons hängen vom Gold ab → jeden Frame aktualisieren.
  for (const button of el.artifactList.querySelectorAll<HTMLButtonElement>("[data-fuse]")) {
    const id = button.dataset.fuse;
    if (id) button.disabled = !canFuse(state, id);
  }

  // Liste/Index nur neu aufbauen, wenn sich etwas geändert hat (läuft sonst 60×/s).
  const signature = [
    artifactSort,
    artifactFilterStat,
    artifactFilterRarity,
    state.devTools ? "dev" : "no-dev",
    ...state.artifacts.map(
      (a) => `${a.id}:${a.copies}:${a.fusions}:${a.equipped ? 1 : 0}`,
    ),
  ].join("|");
  if (signature === artifactSignature) return;
  artifactSignature = signature;

  renderArtifactIndex();

  if (state.artifacts.length === 0) {
    el.artifactList.innerHTML = `
      <p class="settings__note">
        Noch keine Artefakte gefunden – besiegte Bosse lassen etwas fallen.
      </p>
    `;
    return;
  }

  const visible = sortedArtifacts();
  if (visible.length === 0) {
    el.artifactList.innerHTML = `
      <p class="settings__note">Kein Artefakt passt zu Filter & Sortierung.</p>
    `;
    return;
  }

  el.artifactList.innerHTML = visible.map(renderArtifactCard).join("");
}

function renderArtifactCard(instance: ArtifactInstance): string {
  const definition = ARTIFACTS.find((d) => d.id === instance.id);
  if (!definition) return "";

  const fusionFactor = Math.pow(FUSION_BASE_MULTIPLIER, instance.fusions);
  const effectText = definition.effects
    .map((effect) => {
      const scaled = effect.value * fusionFactor;
      if (effect.stat === "cps") return `+${scaled} Klick/s`;
      return `+${(scaled * 100).toFixed(1)} % ${STAT_LABELS[effect.stat] ?? effect.stat}`;
    })
    .join(" · ");
  const fusionPrice = fusionCost(instance);

  return `
    <article class="upgrade-card artifact-card artifact-card--${definition.rarity}">
      <div class="upgrade-card__info">
        <h3 class="upgrade-card__name">${definition.sprite} ${definition.name}</h3>
        <p class="upgrade-card__desc">
          ${RARITY_LABELS[definition.rarity] ?? definition.rarity} · ${effectText}
        </p>
        <p class="upgrade-card__req">
          Kopien: ${instance.copies}${
            instance.fusions > 0
              ? ` · Fusionen: ${instance.fusions} (×${fusionFactor})`
              : ""
          }
        </p>
      </div>
      <div class="artifact-card__actions">
        <button class="upgrade-card__buy" data-artifact-toggle="${instance.id}" type="button">
          ${instance.equipped ? "ABLEGEN" : "AUSRÜSTEN"}
        </button>
        <button class="upgrade-card__buy artifact-card__fuse" data-fuse="${instance.id}" type="button" ${canFuse(state, instance.id) ? "" : "disabled"}>
          VERSCHMELZEN
          <span class="cost">${FUSION_COPIES} Kopien · &#129689; ${formatNumber(fusionPrice)}</span>
        </button>
      </div>
    </article>
  `;
}

function renderArtifactIndex(): void {
  el.artifactIndex.innerHTML = [...ARTIFACTS]
    .sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity))
    .filter(
      (definition) =>
        definition.rarity !== "mysterious" ||
        state.devTools ||
        state.artifacts.some((owned) => owned.id === definition.id),
    )
    .map((definition) => {
      const owned = state.artifacts.find((a) => a.id === definition.id);
      const fusionFactor = owned ? Math.pow(FUSION_BASE_MULTIPLIER, owned.fusions) : 1;
      const effectText = definition.effects
        .map((effect) => {
          const scaled = effect.value * fusionFactor;
          if (effect.stat === "cps") return `+${scaled} Klick/s`;
          return `+${(scaled * 100).toFixed(1)} % ${STAT_LABELS[effect.stat] ?? effect.stat}`;
        })
        .join(" · ");
      return `
      <li class="artifact-index__entry artifact-index__entry--${definition.rarity}" tabindex="0">
        <span>${definition.sprite} ${definition.name}</span>
        <span class="artifact-index__meta">
          ${RARITY_LABELS[definition.rarity] ?? definition.rarity} · ${owned ? `${owned.copies}×` : "–"}
        </span>
        <span class="artifact-index__tooltip"><b>${RARITY_LABELS[definition.rarity] ?? definition.rarity}</b><br>${effectText}${owned && owned.fusions > 0 ? `<br>Fusion ×${fusionFactor}` : ""}</span>
      </li>
    `;
    }).join("");
}

let expeditionSignature = "";

function renderGuild(): void {
  const active = state.expeditions.active;
  const now = Date.now();

  el.expeditionSlots.textContent = `${active.length} / ${state.expeditions.slots}`;

  const signature = active.map((e) => `${e.id}:${e.endsAt}`).join("|");
  if (signature !== expeditionSignature) {
    expeditionSignature = signature;
    el.activeExpeditions.innerHTML =
      active.length === 0
        ? `<p class="settings__note">Keine Expedition unterwegs.</p>`
        : active
            .map((expedition, index) => {
              const definition = EXPEDITIONS.find((d) => d.id === expedition.id);
              return `
                <article class="upgrade-card">
                  <div class="upgrade-card__info">
                    <h3 class="upgrade-card__name">${definition?.name ?? expedition.id}</h3>
                    <p class="upgrade-card__req" data-exp-left="${index}">–</p>
                  </div>
                  <button class="upgrade-card__buy" data-collect-expedition="${index}" type="button">ABHOLEN</button>
                </article>
              `;
            })
            .join("");
  }

  for (let index = 0; index < active.length; index++) {
    const expedition = active[index];
    const left = el.activeExpeditions.querySelector(`[data-exp-left="${index}"]`);
    const button = el.activeExpeditions.querySelector<HTMLButtonElement>(
      `[data-collect-expedition="${index}"]`,
    );
    const remaining = expeditionTimeLeft(expedition, now);

    if (left) {
      left.textContent =
        remaining > 0 ? `Noch ${remaining.toFixed(0)} s` : "Fertig – Belohnung abholen!";
    }
    if (button) button.disabled = !isExpeditionDone(expedition, now);
  }

  for (const button of el.expeditionList.querySelectorAll<HTMLButtonElement>("[data-start-expedition]")) {
    const id = button.dataset.startExpedition;
    const definition = EXPEDITIONS.find((d) => d.id === id);
    button.disabled =
      active.length >= state.expeditions.slots ||
      active.some((e) => e.id === id) ||
      (definition ? !meetsExpeditionRequirements(state, definition) : true);

    const req = id ? el.expeditionList.querySelector(`[data-exp-req="${id}"]`) : null;
    if (req && definition) {
      const percent = definition.reward.goldPerMinutePercent;
      const elfDust = definition.reward.materials?.["elf-dust"];
      const rewardText =
        percent != null
          ? `${percent} % Gold/Min (≈ ${formatNumber(expeditionGoldReward(state, definition))} Gold)`
          : `${definition.reward.artifactRolls ?? 0} Artefakte${elfDust ? ` · ${elfDust} Elfenstaub` : ""}`;
      const reqText = definition.minDps
        ? `Ab ${formatNumber(definition.minDps)} DPS`
        : definition.minZone
          ? `Ab Zone ${definition.minZone}`
          : "";
      const text = `${formatDuration(definition.durationSeconds)} · ${rewardText}${reqText ? ` · ${reqText}` : ""}`;
      if (req.textContent !== text) req.textContent = text;
    }
  }
}

function renderWorkshop(): void {
  for (const material of MATERIALS) {
    const count = el.materialList.querySelector(`[data-material="${material.id}"]`);
    if (count) count.textContent = (state.materials[material.id] ?? 0).toString();
  }

  for (const recipe of RECIPES) {
    const button = el.recipeList.querySelector<HTMLButtonElement>(`[data-craft="${recipe.id}"]`);
    const req = el.recipeList.querySelector(`[data-recipe-req="${recipe.id}"]`);
    const alreadyCrafted = state.artifacts.some((a) => a.id === recipe.resultArtifactId);

    if (button) {
      button.disabled = !canCraft(state, recipe);
      button.textContent = alreadyCrafted ? "HERGESTELLT" : "HERSTELLEN";
    }

    if (req) {
      const materialText = Object.entries(recipe.materials)
        .map(([materialId, amount]) => {
          const material = MATERIALS.find((m) => m.id === materialId);
          return `${material?.name ?? materialId} ${state.materials[materialId] ?? 0}/${amount}`;
        })
        .join(" · ");
      const dreamText = recipe.dreamDustCost
        ? ` · 💤 Traumstaub ${formatNumber(state.dreamDust)}/${recipe.dreamDustCost}`
        : "";
      const zoneText = recipe.minZone
        ? ` · Zone ${formatNumber(state.maxZone)}/${recipe.minZone}`
        : "";
      req.textContent = `${materialText} · Grimoire ${formatNumber(state.grimoire)}/${recipe.grimoireCost}${dreamText}${zoneText}`;
    }
  }
}

function renderRaid(): void {
  const now = Date.now();
  const boss = state.raid.boss;
  const cooldown = raidCooldownLeft(state, now);

  if (boss) {
    el.raidStatus.textContent = "Kampf läuft";
    el.raidBossName.textContent = `Boss: ${boss.name}`;
    el.raidHp.textContent = `${formatNumber(boss.hp)} / ${formatNumber(boss.maxHp)}`;
    el.raidHpFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    el.raidTimer.textContent = `${Math.max(0, state.raid.timeLeft).toFixed(1)} s`;
  } else {
    el.raidStatus.textContent = cooldown > 0 ? "Abklingzeit" : "Bereit";
    el.raidBossName.textContent = "–";
    el.raidHp.textContent = "0 / 0";
    el.raidHpFill.style.width = "0%";
    el.raidTimer.textContent =
      cooldown > 0 ? formatDuration(Math.ceil(cooldown / 1000)) : "–";
  }

  for (const entry of allRaidBosses()) {
    const lock = el.raidBossList.querySelector(`[data-raid-lock="${entry.boss.id}"]`);
    const button = el.raidBossList.querySelector<HTMLButtonElement>(`[data-raid-start="${entry.boss.id}"]`);
    const unlocked = isRaidBossUnlocked(state, entry);

    if (lock) {
      lock.textContent = unlocked ? "Freigeschaltet" : `Ab Zone ${entry.fromZone}`;
    }
    if (button) {
      button.disabled = !unlocked || boss !== null || cooldown > 0;
    }
  }
}

function renderDream(): void {
  el.dreamDust.textContent = formatNumber(state.dreamDust);
  el.dreamDustLifetime.textContent = formatNumber(state.stats.dreamDustEarned ?? 0);
  el.offlineCap.textContent = formatDuration(offlineCapSeconds(state));
  el.offlineSpeed.textContent = `×${offlineSpeedMultiplier(state).toFixed(2)}`;
  el.offlineRolls.textContent = String(offlineArtifactRolls(state));

  for (const definition of OFFLINE_UPGRADES) {
    const level = offlineUpgradeLevel(state, definition.id);
    const cost = offlineUpgradeCost(definition, level);

    const levelEl = el.offlineUpgradeList.querySelector(`[data-offline-level="${definition.id}"]`);
    const costEl = el.offlineUpgradeList.querySelector(`[data-offline-cost="${definition.id}"]`);
    const button = el.offlineUpgradeList.querySelector<HTMLButtonElement>(`[data-buy-offline="${definition.id}"]`);

    if (levelEl) levelEl.textContent = `(Lvl ${level} / ${definition.maxLevel})`;
    if (costEl) {
      costEl.textContent =
        level >= definition.maxLevel
          ? "Maximal"
          : `Kosten: ${formatNumber(cost)} Traumstaub`;
    }
    if (button) {
      button.disabled = level >= definition.maxLevel || state.dreamDust < cost;
    }
  }
}

let lastAutosaveShownSecond = -1;

function renderAutoplay(): void {
  el.autoplayModeBtn.textContent =
    state.autoProgress === "advance" ? "⏩ Auto: Weiter" : "⏩ Auto: Wiederholen";
  el.autoplayModeBtn.classList.toggle("toggle--active", state.autoProgress === "advance");
  el.autoplayBossBtn.textContent = `🔁 Boss-Retry: ${state.bossAutoRetry ? "An" : "Aus"}`;
  el.autoplayBossBtn.classList.toggle("toggle--active", state.bossAutoRetry);

  const remaining = Math.max(
    0,
    Math.ceil((AUTO_SAVE_INTERVAL_MS - (Date.now() - lastAutoSave)) / 1000),
  );
  if (remaining !== lastAutosaveShownSecond) {
    lastAutosaveShownSecond = remaining;
    el.autosaveCountdown.textContent =
      remaining === 0 ? "💾 speichert …" : `💾 ${remaining}s`;
  }
}

function renderDaily(): void {
  const status = dailyStatus(state);
  el.dailyClaim.disabled = !status.canClaim;
  el.dailyClaim.textContent = status.canClaim
    ? `Belohnung abholen (Tag ${status.nextRewardDay})`
    : "Heute schon abgeholt";
  el.dailyStatus.textContent = status.canClaim
    ? `Serie: ${status.streak} ${status.streak === 1 ? "Tag" : "Tage"} · Nächste Belohnung: +${formatNumber(status.gold)} Gold · +${status.dreamDust} 💤${status.tickets ? ` · +${status.tickets} 🎟️` : ""}`
    : `Serie: ${status.streak} Tage · Morgen geht es weiter`;
}

el.dailyClaim.addEventListener("click", () => {
  const reward = claimDailyReward(state);
  if (reward) {
    playSfx("collect");
    showToast(
      `🎁 Tagesbelohnung Tag ${reward.rewardDay}: +${formatNumber(reward.gold)} Gold · +${reward.dreamDust} 💤${reward.tickets ? ` · +${reward.tickets} 🎟️` : ""}`,
    );
  }
  render();
});

let profileSignature = "";

function renderProfile(): void {
  const session = getStoredSession(localStorage);
  const favorite = HERO_DEFINITIONS.find((h) => h.id === state.favoriteHeroId);

  el.profileAvatar.textContent = favorite?.sprite ?? "👤";
  el.profileName.textContent = session?.username ?? "";
  el.profileTitleText.textContent = state.profileTitle
    ? `„${state.profileTitle}“`
    : "Kein Titel gewählt";
  const loginDays = loginDayCount(state);
  const memberText =
    loginDays === 1 ? " · 1 Login-Tag" : ` · ${loginDays} Login-Tage`;
  el.profileMeta.textContent = `Zone ${formatNumber(state.stats.highestZone ?? state.maxZone)} · Reisen ${state.cityIndex} · Errungenschaften ${state.unlockedAchievements.length} (+${state.unlockedAchievements.length} % Bonus)${memberText}`;

  if (session) {
    el.accountName.textContent = state.profileTitle
      ? `${state.profileTitle} · ${session.username}`
      : session.username;
  }

  const ownedHeroIds = state.heroes.filter((h) => h.owned).map((h) => h.id).join(",");
  const signature = `${state.unlockedAchievements.length}|${state.profileTitle}|${ownedHeroIds}|${state.favoriteHeroId}`;
  if (signature === profileSignature) return;
  profileSignature = signature;

  const titles = unlockedPlayerTitles(
    state.unlockedAchievements.length,
    state.unlockedAchievements,
    session?.userKey,
  );
  const allTitles = [{ id: "", label: "", icon: "" }, ...titles];
  el.profileTitles.innerHTML = allTitles
    .map(
      (title) =>
        `<button class="toggle${state.profileTitle === title.label ? " guildhouse-tab--active" : ""}" data-profile-title="${title.label}" type="button">${title.icon ? `${title.icon} ` : ""}${title.label || "Kein Titel"}</button>`,
    )
    .join("");

  el.profileFavorite.innerHTML =
    `<option value="">Kein Lieblingsheld</option>` +
    state.heroes
      .filter((h) => h.owned)
      .map((hero) => {
        const definition = HERO_DEFINITIONS.find((d) => d.id === hero.id);
        return `<option value="${hero.id}"${state.favoriteHeroId === hero.id ? " selected" : ""}>${definition?.sprite ?? ""} ${definition?.name ?? hero.id}</option>`;
      })
      .join("");
}

el.profileTitles.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
    "[data-profile-title]",
  );
  if (!button) return;
  state.profileTitle = button.dataset.profileTitle ?? "";
  playSfx("ui");
  render();
});

el.profileFavorite.addEventListener("change", () => {
  state.favoriteHeroId = el.profileFavorite.value;
  playSfx("ui");
  render();
});

const STAT_ROWS: { label: string; value: () => string }[] = [
  { label: "Spielzeit", value: () => formatPlaytime(state.stats.playtimeSeconds) },
  { label: "Höchste Zone", value: () => state.maxZone.toString() },
  { label: "Aktuelle Zone", value: () => state.zone.toString() },
  { label: "Prestiges", value: () => state.prestigeCount.toString() },
  { label: "Monster besiegt", value: () => formatNumber(state.stats.monstersKilled) },
  { label: "Bosse besiegt", value: () => formatNumber(state.stats.bossesKilled) },
  { label: "Raids gewonnen", value: () => formatNumber(state.stats.raidsWon) },
  { label: "Expeditionen abgeschlossen", value: () => formatNumber(state.stats.expeditionsCompleted) },
  { label: "Artefakte gefunden", value: () => formatNumber(state.stats.artifactsFound) },
  { label: "Gold insgesamt verdient", value: () => formatNumber(state.lifetimeGold) },
  { label: "Aktueller DPS", value: () => formatNumber(totalDps(state)) },
  { label: "Aktueller Klick-Schaden", value: () => formatNumber(clickDamage(state)) },
  { label: "Klicks pro Sekunde", value: () => autoClickerCps(state).toString() },
];

el.statsList.innerHTML = STAT_ROWS.map(
  (row, index) =>
    `<li class="stats-list__row"><span>${row.label}</span><b data-stat="${index}">–</b></li>`,
).join("");

function renderStats(): void {
  STAT_ROWS.forEach((row, index) => {
    const node = el.statsList.querySelector(`[data-stat="${index}"]`);
    if (node) node.textContent = row.value();
  });
}

let achievementToastTimeout: number | null = null;

function showToast(message: string): void {
  el.achievementToast.textContent = message;
  el.achievementToast.classList.remove("hidden");

  if (achievementToastTimeout !== null) window.clearTimeout(achievementToastTimeout);
  achievementToastTimeout = window.setTimeout(() => {
    el.achievementToast.classList.add("hidden");
  }, 3000);
}

function showAchievementToast(achievement: AchievementDefinition): void {
  showToast(`🏅 Errungenschaft: ${achievement.name}`);
}

let fxTimeout: number | null = null;

function hideFx(): void {
  el.fxOverlay.classList.add("hidden");
  el.fxOverlay.classList.remove("fx-playing");
}

function showFx(kind: "forge" | "chest", durationMs: number): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  el.fxOverlay.dataset.kind = kind;
  el.fxForge.classList.toggle("hidden", kind !== "forge");
  el.fxChest.classList.toggle("hidden", kind !== "chest");
  el.fxOverlay.classList.remove("hidden", "fx-playing");
  void el.fxOverlay.offsetWidth; // Animationen neu starten
  el.fxOverlay.classList.add("fx-playing");

  if (fxTimeout !== null) window.clearTimeout(fxTimeout);
  fxTimeout = window.setTimeout(hideFx, durationMs);
  return true;
}

/** Schmiede-Animation: Hammer schlägt dreimal auf den Amboss. */
function playForgeAnimation(recipeName: string): void {
  delete el.fxOverlay.dataset.rarity;
  el.fxCaption.textContent = `🔨 Geschmiedet: ${recipeName}`;
  if (showFx("forge", 1750)) playSfx("hammer");
}

/** Truhen-Animation: Deckel öffnet sich, Glow in der Seltenheitsfarbe. */
function playChestAnimation(
  best: { name: string; rarity: ArtifactRarity; sprite: string },
  count: number,
): void {
  el.fxChest.dataset.rarity = best.rarity;
  el.fxOverlay.dataset.rarity = best.rarity;
  const label = RARITY_LABELS[best.rarity] ?? best.rarity;
  el.fxCaption.textContent =
    count > 1
      ? `Bester Fund: ${best.sprite} ${best.name} (${label})`
      : `${best.sprite} ${best.name} · ${label}`;

  if (showFx("chest", 2050)) {
    playSfx("chest");
    if (RARITY_ORDER.indexOf(best.rarity) >= RARITY_ORDER.indexOf("legendary")) {
      window.setTimeout(() => playSfx("crit"), 950);
    }
  }
}

function renderAchievements(): void {
  const unlockedCount = state.unlockedAchievements.length;
  el.achievementCount.textContent = `${unlockedCount} / ${ACHIEVEMENTS.length}`;
  el.achievementFill.style.width = `${(unlockedCount / ACHIEVEMENTS.length) * 100}%`;
  el.achievementBonus.textContent = `Bonus: +${formatNumber(unlockedCount * ACHIEVEMENT_BONUS_PER_ACHIEVEMENT * 100)} % auf alle Werte (1 % je Errungenschaft)`;

  for (const achievement of ACHIEVEMENTS) {
    const done = state.unlockedAchievements.includes(achievement.id);
    const card = el.achievementGrid.querySelector(`[data-achievement-card="${achievement.id}"]`);
    const progress = el.achievementGrid.querySelector(`[data-achievement-progress="${achievement.id}"]`);
    const fill = el.achievementGrid.querySelector<HTMLElement>(`[data-achievement-fill="${achievement.id}"]`);

    const target = achievementTarget(achievement);
    const current = Math.min(achievementProgress(state, achievement), target);

    card?.classList.toggle("achievement-card--unlocked", done);

    if (fill) fill.style.width = `${target > 0 ? (current / target) * 100 : 0}%`;
    if (progress) {
      progress.textContent = done
        ? "Erreicht!"
        : `${formatNumber(current)} / ${formatNumber(target)}`;
    }
  }
}

function renderThemes(): void {
  for (const tile of el.overallGrid.querySelectorAll<HTMLButtonElement>("[data-overall-id]")) {
    tile.classList.toggle("theme-tile--active", tile.dataset.overallId === state.overallTheme);
  }
  for (const tile of el.styleGrid.querySelectorAll<HTMLButtonElement>("[data-style-id]")) {
    tile.classList.toggle("theme-tile--active", tile.dataset.styleId === state.themeStyle);
  }
  for (const tile of el.fontGrid.querySelectorAll<HTMLButtonElement>("[data-font-id]")) {
    tile.classList.toggle("theme-tile--active", tile.dataset.fontId === state.themeFont);
  }
  for (const tile of el.battleThemeGrid.querySelectorAll<HTMLButtonElement>("[data-battle-theme-id]")) {
    tile.classList.toggle("theme-tile--active", tile.dataset.battleThemeId === state.battleTheme);
  }

  // Marker in den Farbfeldern positionieren
  el.colorPickerMarker.style.left = `${(state.customHue / 360) * 100}%`;
  el.battleColorMarker.style.left = `${(state.battleHue / 360) * 100}%`;
}

function renderHeroes(): void {
  const equipped = state.heroes.filter((h) => h.equipped).length;
  const maxMp = heroMpMax(state);

  el.heroSlots.textContent = `${equipped} / ${MAX_EQUIPPED_HEROES}`;
  el.heroMp.textContent = `${Math.floor(state.heroState.mp)} / ${maxMp}`;
  el.mpFill.style.width = `${maxMp > 0 ? (state.heroState.mp / maxMp) * 100 : 0}%`;
  el.heroBuffs.textContent =
    state.heroState.buffs.length > 0
      ? state.heroState.buffs
          .map(
            (buff) =>
              `${STAT_LABELS[buff.stat] ?? buff.stat} ×${buff.multiplier.toFixed(2)} (${Math.ceil(buff.remaining)} s)`,
          )
          .join(", ")
      : "–";

  el.heroTickets.textContent = state.tickets.toString();
  el.buyTicket.disabled = state.grimoire < TICKET_GRIMOIRE_COST;
  el.pullHero.disabled = state.tickets < 1 || pullableHeroes(state).length === 0;

  for (const hero of state.heroes) {
    const definition = HERO_DEFINITIONS.find((d) => d.id === hero.id);
    if (!definition) continue;

    const action = el.heroList.querySelector<HTMLButtonElement>(`[data-hero-action="${hero.id}"]`);
    if (action) {
      if (!hero.owned && definition.questOnly) {
        action.textContent = "QUEST";
        action.disabled = true;
      } else {
        const ticketCost = heroTicketCost(hero.id);
        action.textContent = !hero.owned
          ? `REKRUTIEREN (${ticketCost} 🎟️ · ${formatNumber(definition.cost)} G)`
          : hero.equipped
            ? "ABLEGEN"
            : "AUSRÜSTEN";
        action.disabled = !hero.owned
          ? state.tickets < ticketCost || state.gold < definition.cost
          : !hero.equipped && equipped >= MAX_EQUIPPED_HEROES;
      }
    }

  }

  updateAbilityButtons(el.heroList);
}

let battleHeroesSignature = "";

/** Aktualisiert alle Fähigkeits-Buttons (Cooldown, MP, Ausrüstung). */
function updateAbilityButtons(container: HTMLElement): void {
  for (const button of container.querySelectorAll<HTMLButtonElement>("[data-cast]")) {
    const abilityId = button.dataset.cast;
    if (!abilityId) continue;

    const ability = HERO_DEFINITIONS.flatMap((hero) => hero.abilities).find(
      (a) => a.id === abilityId,
    );
    if (!ability) continue;

    const cooldown = state.heroState.cooldowns[abilityId] ?? 0;
    button.disabled =
      !isAbilityEquipped(state, abilityId) ||
      cooldown > 0 ||
      state.heroState.mp < ability.mpCost;
    button.innerHTML =
      cooldown > 0
        ? `${ability.name}<span class="ability-cost">${Math.ceil(cooldown)} s</span>`
        : `${ability.name}<span class="ability-cost">${ability.mpCost} MP</span>`;
  }
}

function renderBattleHeroes(): void {
  const equipped = state.heroes.filter((hero) => hero.equipped);
  const maxMp = heroMpMax(state);

  el.battleMp.textContent = `${Math.floor(state.heroState.mp)} / ${maxMp} MP`;
  el.battleMpFill.style.width = `${maxMp > 0 ? (state.heroState.mp / maxMp) * 100 : 0}%`;

  const signature = equipped.map((hero) => hero.id).join("|");
  if (signature !== battleHeroesSignature) {
    battleHeroesSignature = signature;

    el.battleHeroList.innerHTML =
      equipped.length === 0
        ? `<p class="battle__hint">Keine Helden ausgerüstet – im Stadt-Zentrum unter „Helden".</p>`
        : equipped
            .map((hero) => {
              const definition = HERO_DEFINITIONS.find((d) => d.id === hero.id);
              if (!definition) return "";
              return `
                <div class="battle-hero">
                  <span class="battle-hero__sprite" title="${definition.name}">${definition.sprite}</span>
                  <div class="battle-hero__abilities">
                    ${definition.abilities
                      .map(
                        (ability) => `
                          <button class="toggle battle-hero__ability" data-cast="${ability.id}" type="button" title="${ability.description}">
                            ${ability.name}
                          </button>
                        `,
                      )
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("");
  }

  updateAbilityButtons(el.battleHeroList);
}

function renderCity(): void {
  el.cityIndex.textContent = cityName(state.cityIndex);
  el.mapFragments.textContent = formatNumber(state.mapFragments);
  el.cityRequire.textContent = String(cityRequireZone(state.cityIndex));
  el.cityGain.textContent = formatNumber(cityFragmentsGain(state));
  el.travelBtn.disabled = !canTravelToNextCity(state);

  for (const definition of CITY_UPGRADES) {
    const level = cityUpgradeLevel(state, definition.id);
    const cost = cityUpgradeCost(definition, level);
    const available = isCityUpgradeAvailable(state, definition.id);

    const card = el.cityTreeNodes.querySelector(`[data-city-card="${definition.id}"]`);
    const req = el.cityTreeNodes.querySelector(`[data-city-req="${definition.id}"]`);
    const button = el.cityTreeNodes.querySelector<HTMLButtonElement>(`[data-city-buy="${definition.id}"]`);

    card?.classList.toggle("upgrade-card--locked", !available);
    card?.classList.toggle("upgrade-card--purchased", level >= definition.maxLevel);

    if (req) {
      req.textContent = available
        ? `Lvl ${level} / ${definition.maxLevel}${
            level >= definition.maxLevel
              ? " (Max)"
              : ` · ${formatNumber(cost)} Fragmente`
          }`
        : `Benötigt: ${(CITY_UPGRADE_REQUIRES[definition.id] ?? [])
            .map((id) => CITY_TREE.find((n) => n.id === id)?.name ?? id)
            .join(", ")}`;
    }

    if (button) {
      button.textContent = level > 0 ? "LEVEL UP" : "FREISCHALTEN";
      button.disabled =
        !available || level >= definition.maxLevel || state.mapFragments < cost;
    }
  }

  for (const node of CITY_TREE) {
    const learned = state.cityTree.includes(node.id);
    const available = isCityTreeNodeAvailable(state, node.id);
    const card = el.cityTreeNodes.querySelector(`[data-city-card="${node.id}"]`);
    const req = el.cityTreeNodes.querySelector(`[data-city-req="${node.id}"]`);
    const button = el.cityTreeNodes.querySelector<HTMLButtonElement>(`[data-city-buy="${node.id}"]`);

    card?.classList.toggle("upgrade-card--locked", !learned && !available);
    card?.classList.toggle("upgrade-card--purchased", learned);

    if (req) {
      req.textContent = learned
        ? ""
        : available
          ? `Kosten: ${formatNumber(node.cost)} Fragmente`
          : `Benötigt: ${node.requires.map((id) => CITY_TREE.find((n) => n.id === id)?.name ?? id).join(", ")}`;
    }

    if (button) {
      button.textContent = learned ? "GELERNT" : "LERNEN";
      button.disabled = learned || !available || state.mapFragments < node.cost;
    }
  }
}

if (import.meta.env.DEV) {
  setupDevTools();
}

/** Zahl mit Suffix parsen (z. B. "25Ocd", "1.5T", "100Qa" oder "1e6"). */
function parseSuffixNumber(raw: string): number | null {
  const text = raw.trim();
  if (/^[0-9]+(\.[0-9]+)?e[+-]?[0-9]+$/i.test(text)) {
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
  }
  const match = /^([0-9]+(?:[.,][0-9]+)?)\s*([a-zA-Z]*)$/.exec(text);
  if (!match) return null;
  const mantissa = Number(match[1].replace(",", "."));
  if (!Number.isFinite(mantissa)) return null;
  const suffix = match[2].toLowerCase();
  const affix = NUMBER_AFFIXES.find((a) => a.suffix.toLowerCase() === suffix);
  if (!affix) return null;
  return mantissa * Math.pow(10, affix.exponent);
}

/** Dev-Cheat: Gesamt-DPS über den Magier auf den Zielwert einstellen. */
function applySetDps(target: number): boolean {
  const mage =
    state.adventurers.find((a) => a.id === "mage") ??
    state.adventurers.find((a) => a.kind === "dps");
  if (!mage) return false;

  const multiplier = globalMultiplier(state, "dps");
  const flat = flatBonus(state, "dps");
  if (multiplier <= 0) return false;

  if (mage.level < 1) mage.level = 1;
  const milestone = adventurerMilestoneMultiplier(mage);
  const sumValues = state.adventurers
    .filter((a) => a.kind === "dps")
    .reduce((sum, a) => sum + adventurerValue(a), 0);
  const otherValues = sumValues - adventurerValue(mage);

  const neededSum = Math.max(0, (target - flat) / multiplier);
  let neededMage = neededSum - otherValues;
  if (neededMage < 0) {
    // Andere DPS-Abenteurer tragen schon zu viel bei (Dev-Modus: zurücksetzen)
    for (const adventurer of state.adventurers) {
      if (adventurer.kind === "dps" && adventurer.id !== mage.id) adventurer.level = 0;
    }
    neededMage = neededSum;
  }

  mage.valuePerLevel = neededMage / (mage.level * milestone);
  return true;
}

/** Nur im Dev-Server: Test-Werkzeuge (z. B. Gold cheaten). */
function setupDevTools(): void {
  const bar = document.createElement("div");
  bar.className = "devbar";
  bar.innerHTML = `
    <div class="devbar__head">
      <span class="devbar__label">🛠️ Dev-Tools</span>
      <span class="devbar__hint">nur für Tests</span>
    </div>
    <div class="devbar__group">
      <span class="devbar__group-label">🪙 Gold</span>
      <div class="devbar__buttons">
      <button class="toggle" data-dev-gold="100" type="button">+100</button>
      <button class="toggle" data-dev-gold="1000" type="button">+1K</button>
      <button class="toggle" data-dev-gold="10000" type="button">+10K</button>
      <button class="toggle" data-dev-gold="100000" type="button">+100K</button>
      <button class="toggle" data-dev-gold="1000000" type="button">+1M</button>
      </div>
    </div>
    <div class="devbar__group">
      <span class="devbar__group-label">💎 Währungen</span>
      <div class="devbar__buttons">
      <button class="toggle" data-dev-shard="10" type="button">Splitter +10</button>
      <button class="toggle" data-dev-mana="10" type="button">Mana +10</button>
      <button class="toggle" data-dev-memories="10" type="button">Erinn. +10</button>
      <button class="toggle" data-dev-grimoire="10" type="button">Grim. +10</button>
      <button class="toggle" data-dev-legacy="10" type="button">Verm. +10</button>
      <button class="toggle" data-dev-glory="10" type="button">Ruhm +10</button>
      <button class="toggle" data-dev-myth="10" type="button">Myth. +10</button>
      <button class="toggle" data-dev-dream="10" type="button">Traum +10</button>
      </div>
    </div>
    <div class="devbar__group">
      <span class="devbar__group-label">🎁 Drops</span>
      <div class="devbar__buttons">
      <button class="toggle" data-dev-artifact="1" type="button">Artefakt</button>
      <button class="toggle" data-dev-artifact="10" type="button">×10</button>
      <button class="toggle" data-dev-mysterious type="button">Myst. Artefakt</button>
      <button class="toggle" data-dev-material type="button">Material +10</button>
      </div>
    </div>
    <div class="devbar__group">
      <span class="devbar__group-label">🧪 Sonstiges</span>
      <div class="devbar__buttons">
      <button class="toggle" data-dev-zone="10" type="button">Zone +10</button>
      <button class="toggle" data-dev-raid type="button">Raid-Reset</button>
      <button class="toggle" data-dev-freeze type="button">Zeitstopp</button>
      </div>
    </div>
    <div class="devbar__group devbar__group--console">
      <span class="devbar__group-label">⌨️ Konsole</span>
      <div class="devbar__console-row">
        <input id="dev-console-input" class="devbar__console-input" type="text" placeholder="set-zone 300 · set-dps 25Ocd" autocomplete="off" spellcheck="false" />
        <button class="toggle devbar__console-btn" data-dev-console-run type="button">OK</button>
      </div>
      <span id="dev-console-status" class="devbar__console-status"></span>
    </div>
  `;
  devbar = bar;
  mustQuery(".battle").append(bar);

  // Dev-Konsole: Befehle ausführen (aktuell: set-zone <Zahl>)
  const consoleInput = bar.querySelector<HTMLInputElement>("#dev-console-input");
  const consoleStatus = bar.querySelector<HTMLElement>("#dev-console-status");
  const runDevConsole = (): void => {
    if (!consoleInput || !consoleStatus) return;
    const raw = consoleInput.value.trim();
    if (!raw) return;

    const parts = raw.split(/[\s=]+/).filter(Boolean);
    const command = (parts[0] ?? "").toLowerCase();

    if (command === "set-zone" || command === "zone") {
      const value = Number(parts[1]);
      if (parts.length < 2 || !Number.isFinite(value)) {
        consoleStatus.textContent = "Syntax: set-zone <Zahl> (z. B. set-zone 300)";
        return;
      }
      const zone = Math.max(1, Math.floor(value));
      state.zone = zone;
      state.maxZone = Math.max(state.maxZone, zone);
      state.monstersInZone = 0;
      state.boss = null;
      state.bossCooldown = 0;
      spawnMonster(state);
      consoleStatus.textContent = `Zone → ${zone}`;
      render();
      return;
    }

    if (command === "set-gold" || command === "gold") {
      const rawGold =
        parts.length >= 3 && /^[a-zA-Z]+$/.test(parts[2]) ? `${parts[1]}${parts[2]}` : (parts[1] ?? "");
      const targetGold = parseSuffixNumber(rawGold);
      if (rawGold === "" || targetGold == null) {
        consoleStatus.textContent = "Syntax: set-gold <Zahl+Suffix> (z. B. set-gold 1T)";
        return;
      }
      state.gold = targetGold;
      consoleStatus.textContent = `Gold → ${formatNumber(state.gold)}`;
      render();
      return;
    }

    if (command === "set-dps" || command === "dps") {
      const rawValue =
        parts.length >= 3 && /^[a-zA-Z]+$/.test(parts[2]) ? `${parts[1]}${parts[2]}` : (parts[1] ?? "");
      const target = parseSuffixNumber(rawValue);
      if (rawValue === "" || target == null) {
        consoleStatus.textContent = "Syntax: set-dps <Zahl+Suffix> (z. B. set-dps 25Ocd)";
        return;
      }
      if (!applySetDps(target)) {
        consoleStatus.textContent = "set-dps nicht möglich";
        return;
      }
      consoleStatus.textContent = `DPS → ${formatNumber(totalDps(state))}`;
      render();
      return;
    }

    if (command === "help") {
      consoleStatus.textContent = "Befehle: set-zone <Zahl>, set-dps <Zahl+Suffix> (z. B. 25Ocd), set-gold <Zahl+Suffix> (z. B. 1T)";
      return;
    }

    consoleStatus.textContent = `Unbekannter Befehl: ${command} (help)`;
  };
  bar.querySelector<HTMLButtonElement>("[data-dev-console-run]")?.addEventListener("click", runDevConsole);
  consoleInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") runDevConsole();
  });

  bar.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;

    const goldButton = target.closest<HTMLButtonElement>("[data-dev-gold]");
    if (goldButton) {
      const amount = Number(goldButton.dataset.devGold ?? 0);
      if (Number.isFinite(amount)) addGold(state, amount);
      render();
      return;
    }

    if (target.closest("[data-dev-mysterious]")) {
      // Nur für Dev-Tools: ein zufälliges ziehbares geheimnisvolles Artefakt
      const pool = ARTIFACTS.filter((a) => a.rarity === "mysterious" && !a.craftOnly);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) {
        grantArtifact(state, pick.id);
        playChestAnimation(pick, 1);
      }
      render();
      return;
    }

    if (target.closest("[data-dev-artifact]")) {
      const artifactButton = target.closest<HTMLButtonElement>("[data-dev-artifact]");
      const count = Number(artifactButton?.dataset.devArtifact ?? 1);
      for (let i = 0; i < count; i++) rollArtifact(state);
      render();
      return;
    }

    const shardButton = target.closest<HTMLButtonElement>("[data-dev-shard]");
    if (shardButton) {
      state.shards += Number(shardButton.dataset.devShard ?? 0);
      render();
      return;
    }

    const manaButton = target.closest<HTMLButtonElement>("[data-dev-mana]");
    if (manaButton) {
      const amount = Number(manaButton.dataset.devMana ?? 0);
      state.mana += amount;
      state.manaEarned += amount;
      render();
      return;
    }

    const memoriesButton = target.closest<HTMLButtonElement>("[data-dev-memories]");
    if (memoriesButton) {
      const amount = Number(memoriesButton.dataset.devMemories ?? 0);
      state.memories += amount;
      state.memoriesEarned += amount;
      render();
      return;
    }

    const grimoireButton = target.closest<HTMLButtonElement>("[data-dev-grimoire]");
    if (grimoireButton) {
      const amount = Number(grimoireButton.dataset.devGrimoire ?? 0);
      state.grimoire += amount;
      state.grimoireEarned += amount;
      render();
      return;
    }

    const legacyButton = target.closest<HTMLButtonElement>("[data-dev-legacy]");
    if (legacyButton) {
      state.legacy += Number(legacyButton.dataset.devLegacy ?? 0);
      render();
      return;
    }

    const gloryButton = target.closest<HTMLButtonElement>("[data-dev-glory]");
    if (gloryButton) {
      const amount = Number(gloryButton.dataset.devGlory ?? 0);
      state.glory += amount;
      state.gloryEarned += amount;
      render();
      return;
    }

    const mythButton = target.closest<HTMLButtonElement>("[data-dev-myth]");
    if (mythButton) {
      state.myth += Number(mythButton.dataset.devMyth ?? 0);
      render();
      return;
    }

    const dreamButton = target.closest<HTMLButtonElement>("[data-dev-dream]");
    if (dreamButton) {
      const amount = Number(dreamButton.dataset.devDream ?? 0);
      state.dreamDust += amount;
      state.stats.dreamDustEarned = (state.stats.dreamDustEarned ?? 0) + amount;
      render();
      return;
    }

    if (target.closest("[data-dev-raid]")) {
      state.raid.boss = null;
      state.raid.timeLeft = 0;
      state.raid.cooldownUntil = 0;
      render();
      return;
    }

    const zoneButton = target.closest<HTMLButtonElement>("[data-dev-zone]");
    if (zoneButton) {
      const amount = Number(zoneButton.dataset.devZone ?? 0);
      state.zone += amount;
      state.maxZone = Math.max(state.maxZone, state.zone);
      state.monstersInZone = 0;
      state.boss = null;
      state.bossCooldown = 0;
      spawnMonster(state);
      render();
      return;
    }

    const freezeButton = target.closest<HTMLButtonElement>("[data-dev-freeze]");
    if (freezeButton) {
      timeFrozen = !timeFrozen;
      freezeButton.textContent = timeFrozen ? "Zeitstopp: An" : "Zeitstopp";
      render();
      return;
    }

    if (target.closest("[data-dev-material]")) {
      for (const material of MATERIALS) {
        state.materials[material.id] = (state.materials[material.id] ?? 0) + 10;
      }
      render();
    }
  });
}

const DEV_CODE = "pepelino1234";

function toggleDevTools(): void {
  if (state.devTools) {
    state.devTools = false;
    el.devStatus.textContent = "Dev-Tools deaktiviert.";
  } else if (el.devCode.value === DEV_CODE) {
    if (storedSession?.userKey !== "dev_tests") {
      el.devStatus.textContent =
        "Dev-Tools sind nur auf dem Dev_Tests-Konto aktivierbar.";
      return;
    }
    state.devTools = true;
    el.devStatus.textContent = "Dev-Tools aktiviert!";
    el.devCode.value = "";
  } else {
    el.devStatus.textContent = "Falscher Code.";

    // Easter Egg: Auch ein falscher Code zählt für die versteckte Errungenschaft.
    const secret = ACHIEVEMENTS.find((a) => a.id === "secret-dev");
    if (secret && !state.unlockedAchievements.includes(secret.id)) {
      state.unlockedAchievements.push(secret.id);
      showAchievementToast(secret);
    }
  }

  render();
}

el.devToggle.addEventListener("click", toggleDevTools);
el.devCode.addEventListener("keydown", (event) => {
  if (event.key === "Enter") toggleDevTools();
});

// Leertaste greift das Monster an
document.addEventListener("keydown", (event) => {
  if (event.code !== "Space") return;

  const tag = (event.target as HTMLElement).tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  event.preventDefault();
  el.monster.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
});

// Offline-Fortschritt seit dem letzten Speichern nachspielen
const offlineSeconds = Math.max(0, (Date.now() - state.lastSeenAt) / 1000);
const offlineResult = runOfflineSession(state, offlineSeconds);
const dailyHint = dailyStatus(state).canClaim
  ? " · 🎁 Tagesbelohnung verfügbar"
  : "";
if (offlineResult) {
  showToast(
    `🌙 Willkommen zurück! ${formatPlaytime(offlineResult.effectiveSeconds)} Offline-Fortschritt` +
      ` · +${offlineResult.dreamDust} Traumstaub` +
      (offlineResult.artifactRolls > 0 ? ` · +${offlineResult.artifactRolls} Artefakt-Würfe` : "") +
      dailyHint,
  );
} else if (dailyHint) {
  showToast(`🎁 Tagesbelohnung verfügbar – in der Schlafkammer abholen!`);
}
state.lastSeenAt = Date.now();

/** Frischer, leerer Stand (z. B. neue Sitzung vor dem Server-Abgleich). */
function isFreshBlankState(): boolean {
  return (
    state.maxZone <= 1 &&
    state.prestigeCount === 0 &&
    state.lifetimeGold === 0 &&
    state.gold === 0
  );
}

/** Aktuellen Spielstand zum Server hochladen (falls angemeldet). */
function pushSaveToServer(keepalive = false): void {
  const session = getStoredSession(localStorage);
  if (!session) return;
  // Nie einen frischen Stand auf den Server schreiben (würde Fortschritt löschen)
  if (isFreshBlankState()) return;
  void pushServerSave(session, serializeGame(state), fetch, apiOrigin(), keepalive);
}

/**
 * Start-Sync: neueren Stand gewinnen lassen (lokal vs. Server per savedAt).
 * Ein alter globaler Spielstand wird dabei einmalig ins Konto übernommen.
 */
async function syncSaveWithServer(): Promise<void> {
  const session = getStoredSession(localStorage);
  if (!session) return;

  try {
    const serverRaw = await fetchServerSave(session);
    const localRaw = startupLocalRaw;
    const legacyRaw = startupLegacyRaw;
    const savedAtOf = (raw: string | null): number => {
      try {
        return raw ? Number(JSON.parse(raw).savedAt ?? 0) : 0;
      } catch {
        return 0;
      }
    };
    const serverAt = savedAtOf(serverRaw);
    // Effektiver lokaler Stand: Konto-Cache hat Vorrang vor dem Legacy-Relikt
    const effectiveLocalRaw = localRaw ?? legacyRaw;
    const localAt = savedAtOf(effectiveLocalRaw);

    // Frischer/leerer lokaler Stand darf einen Server-Stand nie überschreiben
    const isFreshBlank = (raw: string | null): boolean => {
      if (!raw) return true;
      try {
        const saved = JSON.parse(raw).state;
        return (
          (saved?.maxZone ?? 0) <= 1 &&
          (saved?.prestigeCount ?? 0) === 0 &&
          (saved?.lifetimeGold ?? 0) === 0 &&
          (saved?.gold ?? 0) === 0
        );
      } catch {
        return true;
      }
    };
    const localIsFresh = isFreshBlank(effectiveLocalRaw);

    if (serverRaw && (serverAt > localAt || localIsFresh)) {
      const loaded = deserializeGame(serverRaw);
      if (loaded) {
        Object.assign(state, loaded);
        saveGame(state, activeStorage);
        if (legacyRaw) clearSaves(localStorage);
        render();
        showToast("☁️ Spielstand vom Server geladen");
        return;
      }
    }

    if (localRaw || legacyRaw) {
      const ok = await pushServerSave(session, serializeGame(state));
      if (ok) {
        saveGame(state, activeStorage);
        if (legacyRaw) clearSaves(localStorage);
      }
    }
  } catch {
    // Offline-Modus: lokaler Stand bleibt gültig
  }
}

/** Konto-Overlay (ohne Session) bzw. Konto-Chip + Abmelden (mit Session). */
function setupAccounts(): void {
  if (storedSession) {
    el.accountName.textContent = storedSession.username;
    el.logoutBtn.addEventListener("click", () => {
      void (async () => {
        saveGame(state, activeStorage);
        const session = getStoredSession(localStorage);
        if (session) {
          await Promise.race([
            pushServerSave(session, serializeGame(state), fetch, apiOrigin(), true),
            new Promise((resolve) => window.setTimeout(resolve, 2000)),
          ]);
        }
        clearSession(localStorage);
        location.reload();
      })();
    });
    return;
  }

  el.accountChip.classList.add("hidden");
  el.logoutBtn.classList.add("hidden");
  el.accountOverlay.classList.remove("hidden");

  let mode: "login" | "register" = "login";
  const setMode = (next: "login" | "register"): void => {
    mode = next;
    el.accountTabLogin.classList.toggle("account-tab--active", next === "login");
    el.accountTabRegister.classList.toggle("account-tab--active", next === "register");
    el.accountSubmit.textContent = next === "login" ? "Anmelden" : "Registrieren";
    el.accountMessage.textContent = "";
  };
  el.accountTabLogin.addEventListener("click", () => setMode("login"));
  el.accountTabRegister.addEventListener("click", () => setMode("register"));

  el.accountForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void (async () => {
      el.accountSubmit.disabled = true;
      el.accountMessage.textContent = "Verbinde mit dem Server …";
      const username = el.accountUsername.value;
      const password = el.accountPassword.value;
      const result =
        mode === "login"
          ? await loginAccount(username, password)
          : await registerAccount(username, password);
      el.accountSubmit.disabled = false;
      if (!result.ok) {
        el.accountMessage.textContent = result.message;
        return;
      }
      saveSession(result.session, localStorage);
      location.reload();
    })();
  });
}

setupAccounts();
void syncSaveWithServer();

render();
