import type { GameState, TreeLayer, TreeNode } from "../core/state";
import { TREE_NODES } from "../data/tree";

/** Währung, mit der ein Layer seine Knoten bezahlt. */
export function layerCurrency(state: GameState, layer: TreeLayer): number {
  switch (layer) {
    case "l1":
      return state.mana;
    case "l2":
      return state.memories;
    case "l3":
      return state.grimoire;
    case "l4":
      return state.legacy;
    case "l5":
      return state.glory;
    case "l6":
      return state.myth;
  }
}

function spendLayerCurrency(
  state: GameState,
  layer: TreeLayer,
  amount: number,
): void {
  switch (layer) {
    case "l1":
      state.mana -= amount;
      break;
    case "l2":
      state.memories -= amount;
      break;
    case "l3":
      state.grimoire -= amount;
      break;
    case "l4":
      state.legacy -= amount;
      break;
    case "l5":
      state.glory -= amount;
      break;
    case "l6":
      state.myth -= amount;
      break;
  }
}

/** Noch nicht gelernt und alle Voraussetzungen im selben Layer erfüllt? */
export function isTreeNodeAvailable(state: GameState, node: TreeNode): boolean {
  const learned = state.trees[node.layer];
  if (learned.includes(node.id)) return false;
  if ((node.minCity ?? 0) > state.cityIndex) return false;
  return node.requires.every((required) => learned.includes(required));
}

export function buyTreeNode(state: GameState, nodeId: string): boolean {
  const node = TREE_NODES.find((n) => n.id === nodeId);
  if (!node || !isTreeNodeAvailable(state, node)) return false;
  if (layerCurrency(state, node.layer) < node.cost) return false;

  spendLayerCurrency(state, node.layer, node.cost);
  state.trees[node.layer].push(node.id);
  return true;
}
