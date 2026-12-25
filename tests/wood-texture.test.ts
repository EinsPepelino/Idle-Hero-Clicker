import { describe, expect, it } from "vitest";

import { createWoodTexture } from "../src/core/wood-texture";

describe("Holztextur", () => {
  it("erzeugt Bretter mit Maserung als SVG-Data-URI", () => {
    const texture = createWoodTexture();

    expect(texture.startsWith('url("data:image/svg+xml,')).toBe(true);

    const svg = decodeURIComponent(
      texture.slice('url("data:image/svg+xml,'.length, -2),
    );
    expect(svg).toContain("<svg");
    expect((svg.match(/<rect /g) ?? []).length).toBeGreaterThan(20);
    expect(svg).toContain("<path"); // Maserung/Risse
    expect(svg).toContain("#d8a866"); // helle Maserung
    expect(svg).toContain('stroke="#2a1a0c"'); // Knotenringe
  });

  it("ist deterministisch (gleicher Seed = gleiche Textur)", () => {
    expect(createWoodTexture(300, 200, 7)).toBe(createWoodTexture(300, 200, 7));
    expect(createWoodTexture(300, 200, 7)).not.toBe(createWoodTexture(300, 200, 8));
  });
});
