import type { GameState } from "../core/state";
import { addGold } from "./economy";
import { goldPerMinute } from "./expeditions";

/**
 * Tägliche Belohnung fürs Einloggen (Kalendertage, lokal):
 * Aufeinanderfolgende Tage bauen die Serie auf (Tag 1–7-Belohnung zyklisch),
 * ein verpasster Tag startet die Serie neu bei Tag 1.
 * Gold = 30 Minuten deiner aktuellen Goldrate × Tagesstufe,
 * dazu Traumstaub = Tagesstufe und Tickets an Tag 3 (+1) und Tag 7 (+3).
 */

export const DAILY_CYCLE_DAYS = 7;
const GOLD_MINUTES_PER_DAY = 30;

export interface DailyReward {
  streak: number;
  rewardDay: number;
  gold: number;
  dreamDust: number;
  tickets: number;
}

export interface DailyStatus {
  canClaim: boolean;
  streak: number;
  nextRewardDay: number;
  gold: number;
  dreamDust: number;
  tickets: number;
}

function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function rewardForDay(rewardDay: number, goldPerMinuteValue: number): Omit<DailyReward, "streak"> {
  return {
    rewardDay,
    gold: goldPerMinuteValue * GOLD_MINUTES_PER_DAY * rewardDay,
    dreamDust: rewardDay,
    tickets: rewardDay === 7 ? 3 : rewardDay === 3 ? 1 : 0,
  };
}

/** Nächste fällige Belohnung (auch als Vorschau nutzbar, ohne zu buchen). */
export function dailyStatus(state: GameState, now: Date = new Date()): DailyStatus {
  const today = dateKey(now);
  const lastDate = state.stats.lastDailyDate ?? "";
  const canClaim = lastDate !== today;

  let streak = state.stats.dailyStreak ?? 0;
  if (canClaim) {
    const yesterday = dateKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));
    streak = lastDate === yesterday ? streak + 1 : 1;
  }

  const rewardDay = ((streak - 1) % DAILY_CYCLE_DAYS) + 1;
  const reward = rewardForDay(rewardDay, goldPerMinute(state));

  return {
    canClaim,
    streak,
    nextRewardDay: rewardDay,
    gold: reward.gold,
    dreamDust: reward.dreamDust,
    tickets: reward.tickets,
  };
}

/** Heutigen Kalendertag als Login-Tag eintragen (einmal pro Tag). */
export function recordLoginDay(state: GameState, now: Date = new Date()): boolean {
  const today = dateKey(now);
  const days = state.stats.loginDays ?? (state.stats.loginDays = []);
  if (days.includes(today)) return false;
  days.push(today);
  if (days.length > 730) days.splice(0, days.length - 730);
  return true;
}

/** Anzahl einzigartiger Login-Tage (fürs Profil). */
export function loginDayCount(state: GameState): number {
  return state.stats.loginDays?.length ?? 0;
}

/** Belohnung abholen (einmal pro Kalendertag), sonst null. */
export function claimDailyReward(
  state: GameState,
  now: Date = new Date(),
): DailyReward | null {
  const status = dailyStatus(state, now);
  if (!status.canClaim) return null;

  const reward: DailyReward = {
    streak: status.streak,
    rewardDay: status.nextRewardDay,
    gold: status.gold,
    dreamDust: status.dreamDust,
    tickets: status.tickets,
  };

  if (reward.gold > 0) addGold(state, reward.gold);
  state.dreamDust += reward.dreamDust;
  state.stats.dreamDustEarned = (state.stats.dreamDustEarned ?? 0) + reward.dreamDust;
  state.tickets += reward.tickets;
  state.stats.dailyStreak = reward.streak;
  state.stats.lastDailyDate = dateKey(now);
  state.stats.dailyClaimedTotal = (state.stats.dailyClaimedTotal ?? 0) + 1;

  return reward;
}
