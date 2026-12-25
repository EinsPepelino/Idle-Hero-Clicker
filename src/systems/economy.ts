import type { GameState } from "../core/state";

/**
 * Gold gutschreiben und dabei die Prestige-Basis (`goldEarned`)
 * und die Lebenszeit-Statistik pflegen.
 */
export function addGold(state: GameState, amount: number): void {
  if (amount <= 0) return;
  state.gold += amount;
  state.goldEarned += amount;
  state.lifetimeGold += amount;
}
