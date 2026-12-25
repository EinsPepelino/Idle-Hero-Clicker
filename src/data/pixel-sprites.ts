import type { PixelSprite } from "../core/pixel-art";
import { SpriteCanvas } from "../core/sprite-canvas";

/**
 * Prozedural gezeichnete Monster im 256×256-Design.
 * Formen werden auf ein Pixelraster gemalt, die Außenlinie automatisch gezogen.
 */

const WOLF_PALETTE = {
  O: "#23252b",
  G: "#8a8f98",
  L: "#b9bec7",
  D: "#5e626b",
  W: "#e4e7ec",
  K: "#17171b",
};

function buildWolf(): PixelSprite {
  const canvas = new SpriteCanvas(256, 256);
  const p = WOLF_PALETTE;

  // ---- Buschiger Schwanz: eine durchgehende Kette aus überlappenden Kreisen ----
  const tail: [number, number, number][] = [
    [42, 130, 15],
    [34, 124, 14],
    [27, 117, 13],
    [20, 109, 12],
    [13, 101, 10],
    [7, 93, 8],
  ];
  for (const [x, y, r] of tail) canvas.fillEllipse(x, y, r, r * 0.75, p.D);
  // helle Unterseite des Schwanzes
  for (const [x, y, r] of tail) canvas.fillEllipse(x + 2, y + r * 0.45, r * 0.5, 2, p.G);

  // ---- Hinterbeine ----
  canvas.fillEllipse(72, 178, 22, 20, p.G); // Keule
  canvas.fillRect(62, 186, 16, 44, p.G);
  canvas.fillRect(58, 226, 24, 8, p.K); // Pfote

  canvas.fillRect(90, 188, 14, 42, p.D);
  canvas.fillRect(88, 226, 20, 8, p.K);

  // ---- Vorderbeine ----
  canvas.fillEllipse(156, 176, 18, 18, p.L); // Schulter
  canvas.fillRect(146, 186, 16, 44, p.G);
  canvas.fillRect(142, 226, 24, 8, p.K);

  canvas.fillRect(172, 184, 14, 46, p.D);
  canvas.fillRect(170, 226, 20, 8, p.K);

  // ---- Körper ----
  canvas.fillEllipse(104, 156, 64, 32, p.G);
  canvas.fillEllipse(76, 158, 34, 36, p.G);

  // dunkler Rücken
  canvas.fillEllipse(100, 134, 56, 12, p.D);

  // Brust & Bauch
  canvas.fillEllipse(160, 156, 24, 36, p.L);
  canvas.fillEllipse(112, 182, 42, 9, p.W);

  // ---- Fell-Struktur: zackige Ränder ----
  const tufts: [number, number][] = [
    [62, 130],
    [78, 126],
    [96, 124],
    [114, 126],
    [132, 130], // Rücken
    [86, 188],
    [104, 190],
    [122, 188],
    [140, 184], // Bauch
    [168, 140],
    [174, 154],
    [170, 168], // Brust
    [180, 104],
    [186, 116], // Hals
  ];
  for (const [x, y] of tufts) canvas.fillEllipse(x, y, 4, 2, p.G);

  // ---- Fell-Striche ----
  const strokes: [number, number, number, string][] = [
    [92, 140, 6, p.D],
    [104, 146, 8, p.D],
    [118, 142, 5, p.D],
    [98, 160, 6, p.L],
    [112, 166, 7, p.L],
    [126, 158, 5, p.D],
    [86, 152, 5, p.L],
    [134, 170, 6, p.L],
    [160, 146, 8, p.L],
    [156, 162, 7, p.L],
  ];
  for (const [x, y, h, color] of strokes) canvas.fillRect(x, y, 2, h, color);

  // ---- Hals ----
  canvas.fillEllipse(176, 120, 20, 28, p.G);

  // ---- Kopf ----
  canvas.fillEllipse(192, 92, 28, 22, p.G);

  // Schnauze
  canvas.fillEllipse(220, 104, 22, 12, p.L);
  // Kiefer
  canvas.fillEllipse(214, 112, 16, 7, p.W);
  // Nase mit Glanzpunkt
  canvas.fillEllipse(234, 100, 6, 4, p.K);
  canvas.fillRect(232, 98, 2, 2, p.L);

  // Ohren (außen + innen)
  canvas.fillEllipse(180, 58, 8, 18, p.G);
  canvas.fillEllipse(198, 62, 8, 16, p.G);
  canvas.fillEllipse(180, 62, 4, 10, p.D);
  canvas.fillEllipse(198, 66, 4, 9, p.D);

  // Auge mit Glanzpunkt
  canvas.fillRect(204, 84, 6, 6, p.K);
  canvas.fillRect(205, 85, 2, 2, p.W);

  canvas.outline(p.O);

  return { palette: p, rows: canvas.toRows(p) };
}

const GOLEM_PALETTE = {
  O: "#17150f",
  S: "#6f6a60",
  L: "#8f897c",
  D: "#4a463d",
  E: "#7ed957",
  C: "#2a2721",
};

function buildGolem(): PixelSprite {
  const canvas = new SpriteCanvas(256, 256);
  const p = GOLEM_PALETTE;

  // ---- Beine ----
  canvas.fillRect(84, 192, 32, 36, p.D);
  canvas.fillRect(140, 192, 32, 36, p.D);
  canvas.fillRect(80, 224, 40, 10, p.S);
  canvas.fillRect(136, 224, 40, 10, p.S);

  // ---- Arme ----
  canvas.fillRect(48, 108, 28, 72, p.S);
  canvas.fillRect(180, 108, 28, 72, p.S);

  // Fäuste
  canvas.fillEllipse(62, 192, 20, 18, p.D);
  canvas.fillEllipse(194, 192, 20, 18, p.D);
  // Finger-Knubbel
  canvas.fillRect(46, 196, 8, 6, p.L);
  canvas.fillRect(58, 200, 8, 6, p.L);
  canvas.fillRect(178, 200, 8, 6, p.L);
  canvas.fillRect(190, 196, 8, 6, p.L);

  // ---- Schultern ----
  canvas.fillEllipse(72, 104, 26, 22, p.S);
  canvas.fillEllipse(184, 104, 26, 22, p.S);

  // ---- Kopf ----
  canvas.fillEllipse(128, 68, 34, 26, p.S);
  // glühende Augen
  canvas.fillRect(110, 60, 12, 8, p.E);
  canvas.fillRect(134, 60, 12, 8, p.E);
  // Pupillen
  canvas.fillRect(114, 62, 4, 4, p.C);
  canvas.fillRect(138, 62, 4, 4, p.C);

  // ---- Körper ----
  canvas.fillEllipse(128, 152, 60, 50, p.S);

  // ---- Steinplatten ----
  canvas.fillEllipse(128, 128, 26, 14, p.L);
  canvas.fillRect(96, 140, 24, 18, p.D);
  canvas.fillRect(140, 132, 22, 20, p.L);
  canvas.fillRect(108, 164, 30, 22, p.D);
  canvas.fillRect(150, 168, 18, 16, p.L);

  // ---- Risse ----
  canvas.fillRect(120, 96, 4, 28, p.C);
  canvas.fillRect(124, 122, 24, 4, p.C);
  canvas.fillRect(96, 172, 4, 26, p.C);

  // ---- Moos ----
  canvas.fillRect(76, 208, 14, 6, p.E);
  canvas.fillRect(186, 214, 18, 6, p.E);
  canvas.fillRect(100, 232, 12, 4, p.E);

  canvas.outline(p.O);

  return { palette: p, rows: canvas.toRows(p) };
}

export const PIXEL_SPRITES: Record<string, PixelSprite> = {
  Wolf: buildWolf(),
  Golem: buildGolem(),
};
