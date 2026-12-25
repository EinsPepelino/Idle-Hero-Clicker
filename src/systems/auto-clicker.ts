import { autoClickerCps } from "../core/multipliers";
import type { GameState } from "../core/state";
import { rollClickDamage } from "./adventurers";
import { damageTarget } from "./combat";

/**
 * Führt automatische Klicks entsprechend der CPS-Rate aus.
 * Auto-Klicks nutzen den normalen Klick-Schaden inkl. Krit-Chance
 * (aber ohne visuelle Krit-Effekte).
 */
export function runAutoClicker(
  state: GameState,
  delta: number,
  rng: () => number = Math.random,
): void {
  const cps = autoClickerCps(state);
  if (cps <= 0) return;

  state.clickAccumulator += cps * delta;

  // Begrenzung, damit ein langer Frame nicht hunderte Klicks auslöst.
  let clicks = 0;
  while (state.clickAccumulator >= 1 && clicks < 60) {
    state.clickAccumulator -= 1;
    clicks += 1;
    damageTarget(state, rollClickDamage(state, rng).amount);
  }
}
