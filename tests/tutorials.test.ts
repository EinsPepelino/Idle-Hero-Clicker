import { describe, expect, it } from "vitest";

import { createInitialState } from "../src/systems/combat";
import { pendingTutorials } from "../src/systems/tutorials";

describe("Tutorials", () => {
  it("zeigt das Willkommens-Tutorial nur einmal", () => {
    const state = createInitialState();
    expect(pendingTutorials(state).some((t) => t.id === "welcome")).toBe(true);

    state.seenTutorials.push("welcome");
    expect(pendingTutorials(state).some((t) => t.id === "welcome")).toBe(false);
  });

  it("schaltet Kontext-Tutorials erst bei passendem Trigger frei", () => {
    const state = createInitialState();
    state.seenTutorials.push("welcome");

    expect(pendingTutorials(state).some((t) => t.id === "first-boss")).toBe(false);

    state.boss = { monster: { name: "Test", maxHp: 10, hp: 10 }, timeLeft: 30 };
    expect(pendingTutorials(state).some((t) => t.id === "first-boss")).toBe(true);
  });
});
