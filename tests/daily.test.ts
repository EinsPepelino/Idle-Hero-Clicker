import { describe, expect, it } from "vitest";

import { createInitialState } from "../src/systems/combat";
import { claimDailyReward, dailyStatus, loginDayCount, recordLoginDay } from "../src/systems/daily";
import { goldPerMinute } from "../src/systems/expeditions";

describe("Tagesbelohnung", () => {
  it("zahlt an Tag 1 Gold (30 Min. Rate), Traumstaub und keine Tickets", () => {
    const state = createInitialState();
    state.adventurers.find((a) => a.id === "mage")!.level = 10;
    const day1 = new Date(2026, 0, 1, 12);

    const reward = claimDailyReward(state, day1);

    expect(reward).not.toBeNull();
    expect(reward!.streak).toBe(1);
    expect(reward!.rewardDay).toBe(1);
    expect(reward!.gold).toBeCloseTo(goldPerMinute(state) * 30, 6);
    expect(reward!.dreamDust).toBe(1);
    expect(reward!.tickets).toBe(0);
    expect(state.stats.dailyStreak).toBe(1);
  });

  it("zählt einzigartige Login-Tage (nicht das Konto-Alter)", () => {
    const state = createInitialState();

    expect(recordLoginDay(state, new Date(2026, 0, 1, 8))).toBe(true);
    expect(recordLoginDay(state, new Date(2026, 0, 1, 20))).toBe(false); // gleicher Tag
    expect(recordLoginDay(state, new Date(2026, 0, 2, 8))).toBe(true);
    expect(recordLoginDay(state, new Date(2026, 0, 10, 8))).toBe(true); // Lücke zählt auch

    expect(loginDayCount(state)).toBe(3);
    expect(state.stats.loginDays).toEqual(["2026-01-01", "2026-01-02", "2026-01-10"]);
  });

  it("ist am selben Tag nicht erneut abholbar", () => {
    const state = createInitialState();
    const day1 = new Date(2026, 0, 1, 12);

    claimDailyReward(state, day1);
    expect(claimDailyReward(state, day1)).toBeNull();
    expect(dailyStatus(state, day1).canClaim).toBe(false);
  });

  it("baut aufeinanderfolgende Tage zur Serie aus (Tag 3 = Ticket, Tag 7 = 3 Tickets)", () => {
    const state = createInitialState();

    for (let day = 1; day <= 7; day++) {
      const reward = claimDailyReward(state, new Date(2026, 0, day, 12));
      expect(reward!.streak).toBe(day);
      expect(reward!.rewardDay).toBe(day);
      expect(reward!.dreamDust).toBe(day);
      if (day === 3) expect(reward!.tickets).toBe(1);
      if (day === 7) expect(reward!.tickets).toBe(3);
    }

    expect(state.tickets).toBe(4);
    expect(state.stats.dailyClaimedTotal).toBe(7);
  });

  it("startet nach einem verpassten Tag neu bei Tag 1", () => {
    const state = createInitialState();
    claimDailyReward(state, new Date(2026, 0, 1, 12));
    claimDailyReward(state, new Date(2026, 0, 2, 12));

    const reward = claimDailyReward(state, new Date(2026, 0, 5, 12));

    expect(reward!.streak).toBe(1);
    expect(reward!.rewardDay).toBe(1);
  });
});
