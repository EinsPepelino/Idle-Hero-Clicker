import type { GameState, Upgrade } from "../core/state";

export function isUpgradeUnlocked(state: GameState, upgrade: Upgrade): boolean {
  const requires = upgrade.requires;

  if (requires.type === "always") return true;
  if (requires.type === "zone") return state.zone >= requires.zone;

  const adventurer = state.adventurers.find(
    (a) => a.id === requires.adventurerId,
  );
  return adventurer !== undefined && adventurer.level >= requires.level;
}

export function buyUpgrade(state: GameState, upgradeId: string): boolean {
  const upgrade = state.upgrades.find((u) => u.id === upgradeId);
  if (!upgrade || upgrade.purchased) return false;
  if (!isUpgradeUnlocked(state, upgrade)) return false;
  if (state.gold < upgrade.cost) return false;

  state.gold -= upgrade.cost;
  upgrade.purchased = true;
  return true;
}

/** Anzeigetext für die Freischalt-Bedingung eines Upgrades. */
export function upgradeRequirementLabel(
  state: GameState,
  upgrade: Upgrade,
): string {
  const requires = upgrade.requires;

  if (requires.type === "always") return "Immer verfügbar";
  if (requires.type === "zone") return `Zone ${requires.zone} erreichen`;

  const adventurer = state.adventurers.find(
    (a) => a.id === requires.adventurerId,
  );
  const current = adventurer?.level ?? 0;
  return `${adventurer?.name ?? requires.adventurerId}: Lvl ${current} / ${requires.level}`;
}
