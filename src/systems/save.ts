import type { GameState } from "../core/state";
import { DEFAULT_OVERALL_THEME_ID, OVERALL_THEMES } from "../data/themes";
import { createInitialState } from "./combat";

export const SAVE_VERSION = 1;
export const SAVE_SLOTS = 3;

const MAIN_KEY = "gotc-save";
const BACKUP_INDEX_KEY = "gotc-backup-index";
const backupKey = (slot: number): string => `gotc-save-backup-${slot}`;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Speicher-Adapter mit Namensraum (z. B. pro Benutzerkonto):
 * Alle Schlüssel bekommen den Suffix `:<namespace>`, damit sich
 * Spielstände verschiedener Kontos im selben Browser nicht überschreiben.
 */
export function namespacedStorage(
  namespace: string,
  base: StorageLike = localStorage,
): StorageLike {
  const key = (k: string): string => `${k}:${namespace}`;
  return {
    getItem: (k) => base.getItem(key(k)),
    setItem: (k, value) => base.setItem(key(k), value),
    removeItem: (k) => base.removeItem(key(k)),
  };
}

export interface SaveFile {
  version: number;
  savedAt: number;
  state: GameState;
}

/** Fehlende Felder (ältere Saves) mit Standardwerten auffüllen. */
function normalize(state: GameState): GameState {
  const defaults = createInitialState();

  // Definitionen (Preise, Effekte, Namen) kommen immer aus dem Code –
  // aus dem Save wird nur der Fortschritt übernommen.
  const savedAdventurers = new Map(
    (state.adventurers ?? []).map((a) => [a.id, a.level]),
  );
  const savedUpgrades = new Map(
    (state.upgrades ?? []).map((u) => [u.id, u.purchased]),
  );
  const savedHeroes = new Map(
    (state.heroes ?? []).map((h) => [h.id, h]),
  );

  // Standard-Design „Loot Loop“: Alte Saves mit noch unveränderten
  // Einzel-Einstellungen (Klassisch/Standard/Standard/Standard) werden
  // einmalig auf das Standard-Gesamt-Design umgestellt. Eigene Wahlen bleiben.
  const defaultOverallTheme =
    OVERALL_THEMES.find((theme) => theme.id === DEFAULT_OVERALL_THEME_ID) ??
    OVERALL_THEMES[0];
  const useDefaultOverallTheme =
    !state.overallTheme &&
    state.themeColor === "classic" &&
    state.themeStyle === "default" &&
    state.themeFont === "default" &&
    state.battleTheme === "plain";

  return {
    ...defaults,
    ...state,
    adventurers: defaults.adventurers.map((adventurer) => ({
      ...adventurer,
      level: savedAdventurers.get(adventurer.id) ?? 0,
    })),
    upgrades: defaults.upgrades.map((upgrade) => ({
      ...upgrade,
      purchased: savedUpgrades.get(upgrade.id) ?? false,
    })),
    heroes: defaults.heroes.map((hero) => {
      const saved = savedHeroes.get(hero.id);
      return {
        ...hero,
        owned: saved?.owned ?? false,
        equipped: saved?.equipped ?? false,
      };
    }),
    volumes: { ...defaults.volumes, ...state.volumes },
    effects: { ...defaults.effects, ...state.effects },
    pity: { ...defaults.pity, ...state.pity },
    trees: { ...defaults.trees, ...state.trees },
    expeditions: { ...defaults.expeditions, ...state.expeditions },
    raid: { ...defaults.raid, ...state.raid },
    themeColor: useDefaultOverallTheme
      ? defaultOverallTheme.themeColor
      : (state.themeColor ?? defaults.themeColor),
    themeStyle: useDefaultOverallTheme
      ? defaultOverallTheme.themeStyle
      : (state.themeStyle ?? defaults.themeStyle),
    themeFont: useDefaultOverallTheme
      ? defaultOverallTheme.themeFont
      : (state.themeFont ?? defaults.themeFont),
    battleTheme: useDefaultOverallTheme
      ? defaultOverallTheme.battleTheme
      : (state.battleTheme ?? defaults.battleTheme),
    overallTheme: useDefaultOverallTheme
      ? defaultOverallTheme.id
      : "overallTheme" in state
        ? state.overallTheme
        : defaults.overallTheme,
    stats: {
      ...defaults.stats,
      ...state.stats,
      // Ältere Saves kannten die Lebenszeit-Zähler noch nicht: mind. den
      // aktuellen Traumstaub als gesammelt anrechnen, damit nichts verloren geht.
      dreamDustEarned: state.stats?.dreamDustEarned ?? state.dreamDust ?? 0,
      offlineSessions: state.stats?.offlineSessions ?? 0,
      // Rekord-Zone: bei alten Saves mindestens die aktuelle maxZone anrechnen
      highestZone: Math.max(
        state.stats?.highestZone ?? 0,
        state.maxZone ?? 0,
        defaults.stats.highestZone,
      ),
      dailyStreak: state.stats?.dailyStreak ?? 0,
      lastDailyDate: state.stats?.lastDailyDate ?? "",
      dailyClaimedTotal: state.stats?.dailyClaimedTotal ?? 0,
      loginDays: Array.isArray(state.stats?.loginDays)
        ? state.stats.loginDays
        : state.stats?.lastDailyDate
          ? [state.stats.lastDailyDate]
          : [],
    },
  };
}

export function serializeGame(state: GameState): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: Date.now(), state };
  return JSON.stringify(file);
}

function parseSave(raw: string | null): SaveFile | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<SaveFile>;
    if (!parsed || typeof parsed !== "object" || !parsed.state) return null;

    const version = parsed.version ?? 0;
    if (version > SAVE_VERSION) return null; // Save aus einer neueren Version

    // Migrationen: für v1 noch keine. Künftig Version für Version anheben.
    return {
      version,
      savedAt: parsed.savedAt ?? 0,
      state: normalize(parsed.state),
    };
  } catch {
    return null;
  }
}

export function deserializeGame(raw: string | null): GameState | null {
  return parseSave(raw)?.state ?? null;
}

/** Speichert den Zustand und rotiert den bisherigen Hauptsave in einen Backup-Slot. */
export function saveGame(
  state: GameState,
  storage: StorageLike = localStorage,
): void {
  const previous = storage.getItem(MAIN_KEY);

  if (previous) {
    const slot = Number(storage.getItem(BACKUP_INDEX_KEY) ?? "1");
    storage.setItem(backupKey(slot), previous);
    storage.setItem(BACKUP_INDEX_KEY, String((slot % SAVE_SLOTS) + 1));
  }

  storage.setItem(MAIN_KEY, serializeGame(state));
}

/** Lädt den Hauptsave oder – falls defekt – das neueste Backup. */
export function loadGame(storage: StorageLike = localStorage): GameState | null {
  const main = parseSave(storage.getItem(MAIN_KEY));
  if (main) return main.state;

  let best: SaveFile | null = null;
  for (let slot = 1; slot <= SAVE_SLOTS; slot++) {
    const backup = parseSave(storage.getItem(backupKey(slot)));
    if (backup && (!best || backup.savedAt > best.savedAt)) best = backup;
  }

  return best?.state ?? null;
}

/** Rohen Save-Text (z. B. Import) als Hauptsave ablegen. */
export function storeSave(raw: string, storage: StorageLike = localStorage): void {
  storage.setItem(MAIN_KEY, raw);
}

export function clearSaves(storage: StorageLike = localStorage): void {
  storage.removeItem(MAIN_KEY);
  storage.removeItem(BACKUP_INDEX_KEY);
  for (let slot = 1; slot <= SAVE_SLOTS; slot++) {
    storage.removeItem(backupKey(slot));
  }
}
