import { describe, expect, it } from "vitest";

import { artifactSlotBonus, bossTimerBonus } from "../src/core/multipliers";import { PRESTIGE_GOLD_DIVISOR } from "../src/data/prestige";
import { TREE_NODES } from "../src/data/tree";
import { earlyGameDpsMultiplier, totalDps } from "../src/systems/adventurers";
import { createInitialState } from "../src/systems/combat";
import { addGold } from "../src/systems/economy";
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
} from "../src/systems/prestige";
import { buyTreeNode, isTreeNodeAvailable } from "../src/systems/tree";

function node(id: string) {
  const found = TREE_NODES.find((n) => n.id === id);
  if (!found) throw new Error(`Node fehlt: ${id}`);
  return found;
}

describe("Mana-Gewinn", () => {
  it("ist 0 unter dem Schwellwert", () => {
    const state = createInitialState();
    expect(manaGain(state)).toBe(0);
    expect(canPrestige(state)).toBe(false);
  });

  it("wächst mit der Wurzel des verdienten Goldes", () => {
    const state = createInitialState();

    addGold(state, PRESTIGE_GOLD_DIVISOR); // 1e6 → 1
    expect(manaGain(state)).toBe(1);

    addGold(state, 3 * PRESTIGE_GOLD_DIVISOR); // 4e6 → 2
    expect(manaGain(state)).toBe(2);
  });

  it("wird durch Mana-Tree-Effekte erhöht", () => {
    const state = createInitialState();
    addGold(state, 4 * PRESTIGE_GOLD_DIVISOR); // Basis 2

    state.mana = 20;
    buyTreeNode(state, "l1-awakening");
    buyTreeNode(state, "l1-mana-channel"); // +1 flach
    expect(manaGain(state)).toBe(3);

    buyTreeNode(state, "l1-mana-flow"); // ×2
    expect(manaGain(state)).toBe(5); // floor(2 × 2) + 1
  });

  it("gibt ohne verdientes Gold kein Mana (kein Flat-Loop)", () => {
    const state = createInitialState();
    state.mana = 100;
    buyTreeNode(state, "l1-awakening");
    buyTreeNode(state, "l1-mana-channel"); // +1 flach, aber Basis 0

    expect(manaGain(state)).toBe(0);
    expect(canPrestige(state)).toBe(false);
  });
});

describe("Wiedergeburt", () => {
  it("gibt Mana, setzt den Run zurück und behält den Tree", () => {
    const state = createInitialState();
    addGold(state, 4 * PRESTIGE_GOLD_DIVISOR);

    state.mana = 1;
    buyTreeNode(state, "l1-awakening");
    state.adventurers[0]!.level = 5;
    state.upgrades[0]!.purchased = true;
    state.zone = 7;
    state.maxZone = 7;

    expect(prestige(state)).toBe(true);

    expect(state.mana).toBe(2);
    expect(state.zone).toBe(1);
    expect(state.maxZone).toBe(1);
    expect(state.goldEarned).toBe(0);
    expect(state.adventurers.every((a) => a.level === 0)).toBe(true);
    expect(state.upgrades.every((u) => !u.purchased)).toBe(true);
    expect(state.trees.l1).toContain("l1-awakening");
  });

  it("gibt Startgold aus dem Tree", () => {
    const state = createInitialState();
    state.mana = 10;
    buyTreeNode(state, "l1-awakening");
    buyTreeNode(state, "l1-golden-vein");
    buyTreeNode(state, "l1-capital");

    addGold(state, PRESTIGE_GOLD_DIVISOR);
    expect(prestige(state)).toBe(true);
    expect(state.gold).toBe(50);
  });

  it("verweigert ohne genug verdientes Gold", () => {
    const state = createInitialState();
    expect(prestige(state)).toBe(false);
  });
});

describe("Mana-Tree", () => {
  it("Knoten brauchen ihre Voraussetzungen", () => {
    const state = createInitialState();
    expect(isTreeNodeAvailable(state, node("l1-swift-hands"))).toBe(false);

    state.mana = 10;
    buyTreeNode(state, "l1-awakening");
    expect(isTreeNodeAvailable(state, node("l1-swift-hands"))).toBe(true);
  });

  it("kostet Mana und wird nur einmal gelernt", () => {
    const state = createInitialState();
    state.mana = 1;

    expect(buyTreeNode(state, "l1-awakening")).toBe(true);
    expect(state.mana).toBe(0);
    expect(buyTreeNode(state, "l1-awakening")).toBe(false);
  });

  it("Boss-Timer-Knoten verlängern das Zeitlimit", () => {
    const state = createInitialState();
    state.mana = 10;

    buyTreeNode(state, "l1-awakening");
    buyTreeNode(state, "l1-swift-hands");
    buyTreeNode(state, "l1-boss-slayer");

    expect(bossTimerBonus(state)).toBe(5);
  });

  it("flache DPS-Boni addieren sich nach den Multiplikatoren", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 2; // 3 DPS

    state.mana = 10;
    buyTreeNode(state, "l1-awakening"); // ×1.25
    buyTreeNode(state, "l1-battle-focus"); // +5 flach

    expect(totalDps(state)).toBeCloseTo(3 * 1.25 * earlyGameDpsMultiplier(state) + 5);
  });
});

describe("Aufstieg (L2)", () => {
  it("gibt Erinnerungen und setzt Mana + Mana-Tree zurück", () => {
    const state = createInitialState();
    state.mana = 5;
    state.manaEarned = 400; // sqrt(400 / 100) = 2
    state.trees.l1 = ["l1-awakening"];
    state.adventurers[0]!.level = 3;

    expect(canAscend(state)).toBe(true);
    expect(memoryGain(state)).toBe(2);
    expect(ascend(state)).toBe(true);

    expect(state.memories).toBe(2);
    expect(state.mana).toBe(0);
    expect(state.manaEarned).toBe(0);
    expect(state.trees.l1).toEqual([]);
    expect(state.adventurers.every((a) => a.level === 0)).toBe(true);
  });
});

describe("Transzendenz (L3)", () => {
  it("gibt Grimoire und setzt Erinnerungen + Erinnerungs-Tree zurück", () => {
    const state = createInitialState();
    state.memories = 3;
    state.memoriesEarned = 99; // log10(100) = 2
    state.trees.l2 = ["l2-echo"];

    expect(canTranscend(state)).toBe(true);
    expect(grimoireGain(state)).toBe(2);
    expect(transcend(state)).toBe(true);

    expect(state.grimoire).toBe(2);
    expect(state.grimoireEarned).toBe(2);
    expect(state.memories).toBe(0);
    expect(state.memoriesEarned).toBe(0);
    expect(state.trees.l2).toEqual([]);
  });

  it("gibt ein Rekrutierungs-Ticket", () => {
    const state = createInitialState();
    state.memoriesEarned = 99;

    expect(transcend(state)).toBe(true);
    expect(state.tickets).toBe(1);
  });
});

describe("Vermächtnis (L4)", () => {
  it("gibt Vermächtnis und setzt L1–L3 zurück", () => {
    const state = createInitialState();
    state.grimoireEarned = 90; // sqrt(90 / 10) = 3
    state.grimoire = 5;
    state.memories = 3;
    state.mana = 2;
    state.trees.l1 = ["l1-awakening"];
    state.trees.l2 = ["l2-echo"];
    state.trees.l3 = ["l3-dps"];

    expect(legacyGain(state)).toBe(3);
    expect(canClaimLegacy(state)).toBe(true);
    expect(claimLegacy(state)).toBe(true);

    expect(state.legacy).toBe(3);
    expect(state.grimoireEarned).toBe(0);
    expect(state.grimoire).toBe(0);
    expect(state.memories).toBe(0);
    expect(state.mana).toBe(0);
    expect(state.trees.l1).toEqual([]);
    expect(state.trees.l2).toEqual([]);
    expect(state.trees.l3).toEqual([]);
  });

  it("verlangt genug verdientes Grimoire", () => {
    const state = createInitialState();
    expect(canClaimLegacy(state)).toBe(false);
    expect(claimLegacy(state)).toBe(false);
  });
});

describe("Stadt-Knoten im Prestige-Tree", () => {
  it("sind erst ab der passenden Stadt kaufbar", () => {
    const state = createInitialState();
    const cityNode = TREE_NODES.find((n) => (n.minCity ?? 0) > 0)!;

    state.trees[cityNode.layer] = [...cityNode.requires];
    expect(isTreeNodeAvailable(state, cityNode)).toBe(false);

    state.cityIndex = cityNode.minCity!;
    expect(isTreeNodeAvailable(state, cityNode)).toBe(true);
  });
});

describe("Ruhm (L5) und Mythos (L6)", () => {
  it("sind erst ab bestimmten Städten freigeschaltet", () => {
    const state = createInitialState();
    state.legacyEarned = 500; // gloryGain = 10

    expect(gloryGain(state)).toBe(10);
    expect(canClaimGlory(state)).toBe(false); // Stadt 0

    state.cityIndex = 1;
    expect(canClaimGlory(state)).toBe(true);

    state.gloryEarned = 99; // mythGain = 2
    expect(mythGain(state)).toBe(2);
    expect(canClaimMyth(state)).toBe(false); // Stadt 1

    state.cityIndex = 3;
    expect(canClaimMyth(state)).toBe(true);
  });

  it("claimGlory gibt Ruhm und setzt L1–L4 zurück", () => {
    const state = createInitialState();
    state.cityIndex = 1;
    state.legacyEarned = 500;
    state.legacy = 3;
    state.trees.l4 = ["l4-root"];
    state.trees.l5 = ["l5-root"];

    expect(claimGlory(state)).toBe(true);

    expect(state.glory).toBe(10);
    expect(state.gloryEarned).toBe(10);
    expect(state.legacyEarned).toBe(0);
    expect(state.legacy).toBe(0);
    expect(state.trees.l4).toEqual([]);
    expect(state.trees.l5).toContain("l5-root"); // L5 bleibt
  });

  it("claimMyth gibt Mythos und setzt auch L5 zurück", () => {
    const state = createInitialState();
    state.cityIndex = 3;
    state.gloryEarned = 99;
    state.glory = 5;
    state.trees.l5 = ["l5-root"];
    state.trees.l6 = ["l6-root"];

    expect(claimMyth(state)).toBe(true);

    expect(state.myth).toBe(2);
    expect(state.glory).toBe(0);
    expect(state.gloryEarned).toBe(0);
    expect(state.trees.l5).toEqual([]);
    expect(state.trees.l6).toContain("l6-root"); // L6 bleibt
  });

  it("Artefakt-Slot-Knoten erhöhen die Slots", () => {
    const state = createInitialState();
    expect(artifactSlotBonus(state)).toBe(0);

    state.trees.l5 = ["l5-artifact"];
    expect(artifactSlotBonus(state)).toBe(1);
  });
});

describe("Layer-Trees", () => {
  it("sind getrennt und kosten ihre eigene Währung", () => {
    const state = createInitialState();
    state.memories = 1;

    expect(buyTreeNode(state, "l2-echo")).toBe(true);

    expect(state.memories).toBe(0);
    expect(state.trees.l2).toContain("l2-echo");
    expect(state.trees.l1).toEqual([]);
  });
});
