import { describe, expect, it } from "vitest";

import { pixelSpriteToSvg } from "../src/core/pixel-art";
import { SpriteCanvas } from "../src/core/sprite-canvas";
import { PIXEL_SPRITES } from "../src/data/pixel-sprites";

import { AREAS } from "../src/data/combat";
import { MONSTER_MODELS } from "../src/data/monster-models";
import { MONSTER_DESIGNS } from "../src/data/monster-designs";

describe("Monster-Modelle bis Zone 75", () => {
  it("jedes Monster bis Zone 75 hat ein Modell", () => {
    const covered = new Set([
      ...Object.keys(MONSTER_MODELS),
      ...Object.keys(MONSTER_DESIGNS),
      ...Object.keys(PIXEL_SPRITES),
    ]);

    for (const area of AREAS.filter((a) => a.fromZone <= 75)) {
      for (const monster of [...area.monsters, ...area.bosses]) {
        expect(covered.has(monster.name), monster.name).toBe(true);
      }
    }
  });

  it("alle Modelle sind gültige 256×256-Sprites", () => {
    expect(Object.keys(MONSTER_MODELS).length).toBeGreaterThanOrEqual(50);

    for (const [name, sprite] of Object.entries(MONSTER_MODELS)) {
      expect(sprite.rows).toHaveLength(256);
      expect(sprite.rows[0]).toHaveLength(256);

      for (const row of sprite.rows) {
        for (const char of row) {
          if (char === ".") continue;
          expect(sprite.palette[char], `${name}: ${char}`).toBeDefined();
        }
      }
    }
  });

  it("alle individuellen Designs sind 512×512 mit gültiger Palette", () => {
    for (const [name, sprite] of Object.entries(MONSTER_DESIGNS)) {
      expect(sprite.rows).toHaveLength(512);
      expect(sprite.rows[0]).toHaveLength(512);

      for (const row of sprite.rows) {
        for (const char of row) {
          if (char === ".") continue;
          expect(sprite.palette[char], `${name}: ${char}`).toBeDefined();
        }
      }
    }
  });
});

describe("Pixel-Art", () => {
  it("alle Sprites sind 256×256 und nutzen definierte Farben", () => {
    for (const [name, sprite] of Object.entries(PIXEL_SPRITES)) {
      expect(sprite.rows).toHaveLength(256);

      const width = sprite.rows[0].length;
      expect(width).toBe(256);
      expect(sprite.rows.every((row) => row.length === width), name).toBe(true);

      for (const row of sprite.rows) {
        for (const char of row) {
          if (char === ".") continue;
          expect(sprite.palette[char], `${name}: ${char}`).toBeDefined();
        }
      }
    }
  });

  it("rendert ein SVG mit zusammengefassten Rechtecken", () => {
    const svg = pixelSpriteToSvg(PIXEL_SPRITES.Wolf);

    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain('viewBox="0 0 256 256"');
    expect(svg).toContain("<rect");
    expect(svg).toContain('shape-rendering="crispEdges"');
  });

  it("SpriteCanvas zeichnet Formen, Außenlinie und Zeilen", () => {
    const canvas = new SpriteCanvas(8, 8);
    canvas.fillRect(2, 2, 4, 4, "#fff");
    canvas.fillEllipse(4, 4, 1, 1, "#f00");

    expect(canvas.get(3, 3)).toBe("#fff");
    expect(canvas.get(4, 4)).toBe("#f00");

    canvas.outline("#000");
    expect(canvas.get(1, 3)).toBe("#000"); // links neben der Fläche

    const rows = canvas.toRows({ "#": "#fff", O: "#000", R: "#f00" });
    expect(rows).toHaveLength(8);
    expect(rows[3]).toContain("O");
  });
});
