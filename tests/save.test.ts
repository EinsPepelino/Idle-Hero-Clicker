import { describe, expect, it, vi } from "vitest";

import { HERO_DEFINITIONS } from "../src/data/heroes";
import { createInitialState } from "../src/systems/combat";
import {
  SAVE_VERSION,
  clearSaves,
  deserializeGame,
  loadGame,
  saveGame,
  serializeGame,
  type StorageLike,
} from "../src/systems/save";

function createStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

describe("Speichersystem", () => {
  it("serialisiert und lädt den Spielzustand", () => {
    const state = createInitialState();
    state.gold = 1234;
    state.zone = 7;

    const loaded = deserializeGame(serializeGame(state));

    expect(loaded?.gold).toBe(1234);
    expect(loaded?.zone).toBe(7);
  });

  it("lehnt Saves aus neueren Versionen ab", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION + 1,
      savedAt: 0,
      state: createInitialState(),
    });

    expect(deserializeGame(raw)).toBeNull();
  });

  it("übernimmt aktuelle Definitionen und behält den Fortschritt", () => {
    const state = createInitialState();
    state.upgrades[0].purchased = true;

    const parsed = JSON.parse(serializeGame(state));
    parsed.state.upgrades[0].cost = 999999; // manipulierter Preis im Save

    const loaded = deserializeGame(JSON.stringify(parsed));

    expect(loaded?.upgrades[0].purchased).toBe(true);
    expect(loaded?.upgrades[0].cost).not.toBe(999999);
  });

  it("ergänzt neue Helden aus den Definitionen", () => {
    const state = createInitialState();
    state.heroes[0].owned = true;

    const parsed = JSON.parse(serializeGame(state));
    parsed.state.heroes = parsed.state.heroes.slice(0, 1); // alter Save mit weniger Helden

    const loaded = deserializeGame(JSON.stringify(parsed));

    expect(loaded?.heroes).toHaveLength(HERO_DEFINITIONS.length);
    expect(loaded?.heroes[0].owned).toBe(true);
  });

  it("ergänzt Traumstaub-Lebenszeit bei alten Saves aus dem Bestand", () => {
    const state = createInitialState();
    const parsed = JSON.parse(serializeGame(state));
    delete parsed.state.stats.dreamDustEarned;
    delete parsed.state.stats.offlineSessions;
    parsed.state.dreamDust = 37;

    const loaded = deserializeGame(JSON.stringify(parsed));

    expect(loaded?.dreamDust).toBe(37);
    expect(loaded?.stats.dreamDustEarned).toBe(37);
    expect(loaded?.stats.offlineSessions).toBe(0);
  });

  it("Loot Loop ist Standard-Design für neue Spiele", () => {
    const state = createInitialState();

    expect(state.overallTheme).toBe("lootloop");
    expect(state.themeStyle).toBe("pixel");
    expect(state.themeFont).toBe("pixel");
    expect(state.battleTheme).toBe("dungeon");
  });

  it("stellt alte Saves mit Standard-Einstellungen auf Loot Loop um", () => {
    const state = createInitialState();
    const parsed = JSON.parse(serializeGame(state));
    parsed.state.overallTheme = null;
    parsed.state.themeColor = "classic";
    parsed.state.themeStyle = "default";
    parsed.state.themeFont = "default";
    parsed.state.battleTheme = "plain";

    const loaded = deserializeGame(JSON.stringify(parsed));

    expect(loaded?.overallTheme).toBe("lootloop");
    expect(loaded?.themeStyle).toBe("pixel");
    expect(loaded?.themeFont).toBe("pixel");
    expect(loaded?.battleTheme).toBe("dungeon");
  });

  it("behält eigene Design-Wahlen alter Saves bei", () => {
    const state = createInitialState();
    const parsed = JSON.parse(serializeGame(state));
    parsed.state.overallTheme = null;
    parsed.state.themeStyle = "neon";

    const loaded = deserializeGame(JSON.stringify(parsed));

    expect(loaded?.overallTheme).toBeNull();
    expect(loaded?.themeStyle).toBe("neon");
  });

  it("ergänzt die Rekord-Zone bei alten Saves aus maxZone", () => {
    const state = createInitialState();
    const parsed = JSON.parse(serializeGame(state));
    delete parsed.state.stats.highestZone;
    parsed.state.maxZone = 321;

    const loaded = deserializeGame(JSON.stringify(parsed));

    expect(loaded?.stats.highestZone).toBe(321);
  });

  it("lehnt kaputte Saves ab", () => {
    expect(deserializeGame("{kaputt")).toBeNull();
    expect(deserializeGame(null)).toBeNull();
  });

  it("rotieren Backups und laden bei kaputtem Hauptsave das neueste Backup", () => {
    let now = 1000;
    vi.spyOn(Date, "now").mockImplementation(() => now++);

    try {
      const storage = createStorage();
      const state = createInitialState();

      state.gold = 100;
      saveGame(state, storage); // Hauptsave
      state.gold = 200;
      saveGame(state, storage); // Backup 1 = 100, Haupt = 200
      state.gold = 300;
      saveGame(state, storage); // Backup 2 = 200, Haupt = 300

      expect(loadGame(storage)?.gold).toBe(300);

      storage.setItem("gotc-save", "{kaputt");
      expect(loadGame(storage)?.gold).toBe(200);
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("löscht alle Saves", () => {
    const storage = createStorage();
    saveGame(createInitialState(), storage);
    saveGame(createInitialState(), storage);

    clearSaves(storage);

    expect(loadGame(storage)).toBeNull();
  });
});
