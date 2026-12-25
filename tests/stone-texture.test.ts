import { describe, expect, it } from "vitest";

import { createStoneTexture } from "../src/core/stone-texture";

describe("Steintextur", () => {
  it("erzeugt eine SVG-Data-URI mit einzelnen Steinen", () => {
    const texture = createStoneTexture();

    expect(texture.startsWith('url("data:image/svg+xml,')).toBe(true);

    const svg = decodeURIComponent(
      texture.slice('url("data:image/svg+xml,'.length, -2),
    );
    expect(svg).toContain("<svg");
    expect(svg).toContain('width="1200"');
    expect(svg).toContain('height="800"');

    const stones = (svg.match(/<rect /g) ?? []).length;
    expect(stones).toBeGreaterThan(100); // viele einzelne Steine
    expect(svg).toContain("#3f6b2f"); // Moosflecken
    expect(svg).toContain("<circle"); // Sprenkel
  });

  it("ist deterministisch (gleicher Seed = gleiche Textur)", () => {
    expect(createStoneTexture(300, 200, 7)).toBe(createStoneTexture(300, 200, 7));
    expect(createStoneTexture(300, 200, 7)).not.toBe(createStoneTexture(300, 200, 8));
  });
});
