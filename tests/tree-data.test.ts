import { describe, expect, it } from "vitest";

import { TREE_LAYOUT, TREE_NODES } from "../src/data/tree";

describe("Tree-Daten", () => {
  it("jeder Knoten hat eine Position", () => {
    for (const node of TREE_NODES) {
      expect(TREE_LAYOUT[node.id]).toBeDefined();
    }
  });

  it("IDs sind eindeutig", () => {
    const ids = TREE_NODES.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("Voraussetzungen existieren im selben Layer", () => {
    for (const node of TREE_NODES) {
      for (const required of node.requires) {
        const parent = TREE_NODES.find((n) => n.id === required);
        expect(parent).toBeDefined();
        expect(parent?.layer).toBe(node.layer);
      }
    }
  });

  it("Positionen überlappen sich nicht innerhalb eines Layers", () => {
    for (const layer of ["l1", "l2", "l3"] as const) {
      const cells = TREE_NODES.filter((n) => n.layer === layer).map(
        (n) => `${TREE_LAYOUT[n.id].x}:${TREE_LAYOUT[n.id].y}`,
      );
      expect(new Set(cells).size).toBe(cells.length);
    }
  });

  it("Voraussetzungen sind erreichbar (keine Zyklen)", () => {
    const visit = (id: string, stack: Set<string>): void => {
      expect(stack.has(id)).toBe(false);
      const node = TREE_NODES.find((n) => n.id === id)!;
      stack.add(id);
      for (const required of node.requires) visit(required, stack);
      stack.delete(id);
    };

    for (const node of TREE_NODES) {
      visit(node.id, new Set());
    }
  });
});
