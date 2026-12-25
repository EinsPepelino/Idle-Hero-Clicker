import { describe, expect, it } from "vitest";

import {
  ACHIEVEMENTS,
  isAchievementUnlocked,
  unlockedPlayerTitles,
} from "../src/data/achievements";
import { achievementMultiplier } from "../src/core/multipliers";
import { checkAchievements } from "../src/systems/achievements";
import { createInitialState } from "../src/systems/combat";

describe("Errungenschaften", () => {
  it("haben eindeutige IDs", () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("schalten sich bei erfüllten Bedingungen frei", () => {
    const state = createInitialState();
    state.stats.monstersKilled = 100;

    const unlocked = checkAchievements(state);
    const ids = unlocked.map((a) => a.id);

    expect(ids).toContain("first-blood");
    expect(ids).toContain("hunter-100");
    expect(ids).not.toContain("hunter-1000");
    expect(state.unlockedAchievements.length).toBe(unlocked.length);
  });

  it("werden nur einmal vergeben", () => {
    const state = createInitialState();
    state.stats.monstersKilled = 100;

    checkAchievements(state);
    expect(checkAchievements(state)).toHaveLength(0);
  });

  it("prüfen auch Zonen und Prestiges", () => {
    const state = createInitialState();
    state.maxZone = 50;
    state.prestigeCount = 1;

    const ids = checkAchievements(state).map((a) => a.id);

    expect(ids).toContain("zone-10");
    expect(ids).toContain("zone-50");
    expect(ids).not.toContain("zone-100");
    expect(ids).toContain("prestige-first");
  });

  it("das All-Achievements-Achievement braucht alle anderen", () => {
    const state = createInitialState();
    const completionist = ACHIEVEMENTS[ACHIEVEMENTS.length - 1];

    expect(completionist.condition.type).toBe("allAchievements");
    expect(isAchievementUnlocked(state, completionist)).toBe(false);

    state.unlockedAchievements = ACHIEVEMENTS.filter(
      (a) => a.id !== completionist.id,
    ).map((a) => a.id);

    expect(isAchievementUnlocked(state, completionist)).toBe(true);
  });

  it("Meta-Errungenschaften zählen freigeschaltete Erfolge", () => {
    const state = createInitialState();
    state.unlockedAchievements = ["first-blood", "hunter-100", "hunter-1000", "zone-10", "boss-first"];

    const ids = checkAchievements(state).map((a) => a.id);
    expect(ids).toContain("collector-5");
  });

  it("Errungenschaften geben +1 % Bonus je Erfolg (auf alle Werte)", () => {
    const state = createInitialState();
    expect(achievementMultiplier(state)).toBe(1);

    state.unlockedAchievements = Array.from({ length: 25 }, (_, i) => `x${i}`);
    expect(achievementMultiplier(state)).toBeCloseTo(1.25);
  });

  it("schalten Profil-Titel nach Anzahl und Spezial-Erfolgen frei", () => {
    const few = unlockedPlayerTitles(3, ["first-blood", "hunter-100", "zone-10"]);
    expect(few.map((t) => t.id)).toEqual(["newcomer"]);

    const many = unlockedPlayerTitles(20, ["boss-100"]);
    const ids = many.map((t) => t.id);
    expect(ids).toContain("veteran");
    expect(ids).toContain("boss-slayer");
    expect(ids).not.toContain("legend");

    // Exklusiv-Titel: nur für das Dev_Tests-Konto
    expect(unlockedPlayerTitles(0, [], "dev_tests").map((t) => t.id)).toContain("tester");
    expect(unlockedPlayerTitles(200, ["all-achievements"]).map((t) => t.id)).not.toContain(
      "tester",
    );
    expect(
      unlockedPlayerTitles(200, ["all-achievements"]).map((t) => t.id),
    ).toContain("perfectionist");
  });

  it("prüfen Helden, Trees und Dev-Tools", () => {
    const state = createInitialState();
    state.heroes[0].owned = true;
    state.trees.l1 = [
      "l1-awakening",
      "l1-swift-hands",
      "l1-boss-slayer",
      "l1-mana-channel",
      "l1-mana-flow",
    ];
    state.devTools = true;

    const ids = checkAchievements(state).map((a) => a.id);

    expect(ids).toContain("hero-1");
    expect(ids).toContain("tree-5");
    expect(ids).toContain("secret-dev");
  });

  it("prüfen Traumstaub, Schlafkammer und Elfenstab", () => {
    const state = createInitialState();
    state.stats.dreamDustEarned = 50;
    state.stats.offlineSessions = 10;
    state.dreamDust = 25;
    state.offlineUpgrades = { "dream-capacity": 6, "dream-speed": 4 };
    state.artifacts = [{ id: "elfin-staff", copies: 1, fusions: 0, equipped: true }];

    const ids = checkAchievements(state).map((a) => a.id);

    expect(ids).toContain("dream-1");
    expect(ids).toContain("dream-10");
    expect(ids).toContain("dream-50");
    expect(ids).not.toContain("dream-200");
    expect(ids).toContain("dream-hold-25");
    expect(ids).not.toContain("dream-hold-100");
    expect(ids).toContain("offline-upgrade-1");
    expect(ids).toContain("offline-upgrade-10");
    expect(ids).not.toContain("offline-upgrade-19");
    expect(ids).toContain("offline-session-1");
    expect(ids).toContain("offline-session-10");
    expect(ids).toContain("elfin-staff-crafted");
  });
});
