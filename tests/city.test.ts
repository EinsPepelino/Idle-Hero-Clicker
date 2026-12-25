import { describe, expect, it } from "vitest";

import { artifactMultiplier, heroPassiveMultiplier } from "../src/core/multipliers";
import {
  ARTIFACT_UNSEAL_ZONE,
  CITY_NAMES,
  CITY_REQUIRE_ZONE,
  CITY_TREE,
  CITY_UPGRADES,
  HERO_UNSEAL_ZONE,
  cityCombatBoost,
  cityCurrencyBoost,
  cityName,
  cityRequireZone,
  cityUpgradeCost,
  startingZoneBonus,
  ticketRateMultiplier,
} from "../src/data/city";
import { createInitialState } from "../src/systems/combat";
import {
  buyCityTreeNode,
  buyCityUpgrade,
  canTravelToNextCity,
  cityFragmentsGain,
  isCityTreeNodeAvailable,
  travelToNextCity,
} from "../src/systems/city";
import { manaGain, prestige } from "../src/systems/prestige";

describe("Stadt-Layer", () => {
  it("Reise erst ab der Mindest-Zone", () => {
    const state = createInitialState();
    state.maxZone = CITY_REQUIRE_ZONE - 1;

    expect(canTravelToNextCity(state)).toBe(false);
    expect(travelToNextCity(state)).toBe(false);

    state.maxZone = CITY_REQUIRE_ZONE;
    expect(canTravelToNextCity(state)).toBe(true);
    expect(cityFragmentsGain(state)).toBe(Math.floor(CITY_REQUIRE_ZONE / 10));

    // Anforderung steigt mit jeder Stadt
    const next = createInitialState();
    next.cityIndex = 1;
    next.maxZone = CITY_REQUIRE_ZONE;
    expect(canTravelToNextCity(next)).toBe(false);

    next.maxZone = cityRequireZone(1);
    expect(canTravelToNextCity(next)).toBe(true);
  });

  it("jede Stadt boostet Währungen (×2) und DPS/Klick (×1,5)", () => {
    const state = createInitialState();
    expect(cityCurrencyBoost(state)).toBe(1);
    expect(cityCombatBoost(state)).toBe(1);

    state.cityIndex = 2;
    expect(cityCurrencyBoost(state)).toBe(4);
    expect(cityCombatBoost(state)).toBeCloseTo(2.25);

    // Mana-Gewinn skaliert mit dem Währungs-Boost
    state.goldEarned = 1e6;
    expect(manaGain(state)).toBe(4); // Basis 1 × 4
  });

  it("Harter Reset: behält Stadt-Fortschritt, setzt Prestige-Layer zurück", () => {
    const state = createInitialState();
    state.maxZone = 250;
    state.zone = 250;
    state.mana = 5;
    state.memories = 7;
    state.trees.l1 = ["l1-awakening"];
    state.cityTree = ["city-root"];

    const fragmentsBefore = state.mapFragments;
    expect(travelToNextCity(state)).toBe(true);

    expect(state.cityIndex).toBe(1);
    expect(state.mapFragments).toBeGreaterThan(fragmentsBefore);
    expect(state.mana).toBe(0);
    expect(state.memories).toBe(0);
    expect(state.trees.l1).toEqual([]);
    expect(state.cityTree).toContain("city-root"); // Stadt bleibt erhalten
    expect(state.zone).toBe(1);
  });

  it("Artefakt- und Helden-Buffs sind nach der Reise versiegelt", () => {
    const state = createInitialState();
    state.cityIndex = 1;
    state.artifacts.push({
      id: "storm-gauntlet",
      copies: 1,
      fusions: 0,
      equipped: true,
    });
    state.heroes[0].equipped = true;

    state.zone = ARTIFACT_UNSEAL_ZONE - 1;
    expect(artifactMultiplier(state, "click")).toBe(1);

    state.zone = ARTIFACT_UNSEAL_ZONE;
    expect(artifactMultiplier(state, "click")).toBeGreaterThan(1);

    state.zone = HERO_UNSEAL_ZONE - 1;
    expect(heroPassiveMultiplier(state, "mana")).toBe(1);

    state.zone = HERO_UNSEAL_ZONE;
    expect(heroPassiveMultiplier(state, "mana")).toBeGreaterThan(1);
  });

  it("Start-Zone und Ticket-Rate kommen aus Stadt-Upgrades", () => {
    const state = createInitialState();
    expect(startingZoneBonus(state)).toBe(0);
    expect(ticketRateMultiplier(state)).toBe(1);

    state.mapFragments = 1000;

    // Freischalten: city-root → city-might → city-scout
    buyCityTreeNode(state, "city-root");
    buyCityTreeNode(state, "city-might");
    buyCityTreeNode(state, "city-scout");

    const startUpgrade = CITY_UPGRADES.find(
      (u) => u.effect.type === "startingZone",
    )!;
    const before = startingZoneBonus(state);

    expect(buyCityUpgrade(state, startUpgrade.id)).toBe(true);
    expect(startingZoneBonus(state)).toBe(before + 5);

    // Prestige startet in der erhöhten Zone
    state.goldEarned = 1e6;
    prestige(state);
    expect(state.zone).toBe(1 + startingZoneBonus(state));
  });

  it("Stadt-Upgrades kosten Fragmente und respektieren Max-Level", () => {
    const state = createInitialState();
    const definition = CITY_UPGRADES[0];

    expect(buyCityUpgrade(state, definition.id)).toBe(false);

    // Voraussetzungen im Stadt-Tree freischalten
    state.mapFragments = 1000;
    buyCityTreeNode(state, "city-root");
    buyCityTreeNode(state, "city-might");

    state.mapFragments = cityUpgradeCost(definition, 0);
    expect(buyCityUpgrade(state, definition.id)).toBe(true);
    expect(state.cityUpgrades[definition.id]).toBe(1);
  });

  it("Stadt-Tree-Knoten brauchen Voraussetzungen", () => {
    const state = createInitialState();
    state.mapFragments = 100;

    const child = CITY_TREE.find((n) => n.requires.length > 0)!;
    expect(isCityTreeNodeAvailable(state, child.id)).toBe(false);
    expect(buyCityTreeNode(state, child.id)).toBe(false);

    for (const required of child.requires) {
      buyCityTreeNode(state, required);
    }

    expect(isCityTreeNodeAvailable(state, child.id)).toBe(true);
    expect(buyCityTreeNode(state, child.id)).toBe(true);
  });

  it("Städte haben einzigartige Namen (zyklisch nummeriert)", () => {
    expect(cityName(0)).toBe("Äußerst");
    expect(cityName(1)).toBe("Vorig");
    expect(cityName(CITY_NAMES.length)).toBe("Äußerst 2");

    const names = Array.from({ length: CITY_NAMES.length * 2 }, (_, i) => cityName(i));
    expect(new Set(names).size).toBe(names.length);
  });
});
