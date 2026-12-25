import { describe, expect, it } from "vitest";

import { isMusicPlaying, playSfx, setVolumes, startMusic, stopMusic } from "../src/core/audio";

describe("Audio", () => {
  it("lässt sich ohne AudioContext (Node) gefahrlos aufrufen", () => {
    expect(() => setVolumes(40, 60)).not.toThrow();
    expect(() => playSfx("click")).not.toThrow();
    expect(() => playSfx("crit")).not.toThrow();
    expect(() => playSfx("hammer")).not.toThrow();
    expect(() => playSfx("chest")).not.toThrow();
    expect(() => startMusic()).not.toThrow();
    expect(isMusicPlaying()).toBe(false); // ohne AudioContext startet keine Musik
    expect(() => stopMusic()).not.toThrow();
  });
});
