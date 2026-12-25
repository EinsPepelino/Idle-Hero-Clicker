import type { PixelSprite } from "../core/pixel-art";
import { SpriteCanvas } from "../core/sprite-canvas";

/**
 * Monster-Modelle für alle Gegner bis Zone 75 (Wald, Ruinen, Nebelsumpf).
 * Jedes Monster wird aus einem Archetypen mit eigener Farbpalette und
 * Optionen (Hörner, Flügel, Krone, …) prozedural auf ein 256×256-Raster gemalt.
 *
 * Tiefe entsteht durch Schichten: Silhouette → Schattierung (dunkle Unterseite,
 * heller Glanz) → Details (Augen mit Glanzpunkt, Zähne, Krallen, Adern, Risse).
 */

export interface ModelPalette {
  body: string;
  light: string;
  dark: string;
  accent: string;
  outline: string;
}

export interface ModelOptions {
  big?: boolean;
  horns?: boolean;
  crown?: boolean;
  hat?: boolean;
  antlers?: boolean;
  tusks?: boolean;
  cape?: boolean;
  pincers?: boolean;
  tattered?: boolean;
  legs?: number;
  /** Pilzkappe statt Hexenhut. */
  cap?: boolean;
  /** Fellkragen / Mähne. */
  mane?: boolean;
  /** Dornen bzw. Rückenstacheln. */
  spikes?: boolean;
  /** Vampir- oder Raubtierzähne. */
  fangs?: boolean;
  /** Zauberstab. */
  staff?: boolean;
  /** Fleckenmuster im Fell. */
  spots?: boolean;
  /** Zusätzliche Aura und Funken. */
  glow?: boolean;
  /** Bart. */
  beard?: boolean;
  /** Schnabel (Eulen, Vögel). */
  beak?: boolean;
  /** Kobra-Haube. */
  hood?: boolean;
  /** Federflügel statt Flughaut. */
  feathers?: boolean;
  /** Lange Spitzohren (Elfen). */
  elfEars?: boolean;
  /** Verlängerte Krokodil-Schnauze. */
  longSnout?: boolean;
  /** Nagetier-Merkmale (runde Ohren, Nagezähne, dünner Schwanz). */
  rodent?: boolean;
}

type ArchetypeBuilder = (
  canvas: SpriteCanvas,
  p: ModelPalette,
  o: ModelOptions,
) => void;

function palette(body: string, light: string, dark: string, accent: string): ModelPalette {
  return { body, light, dark, accent, outline: "#17150f" };
}

// ---------------------------------------------------------------------------
// Zeichenhelfer
// ---------------------------------------------------------------------------

/** 1px-Linie (Bresenham) für Adern, Risse, Zweige und Fühler. */
function line(
  c: SpriteCanvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
): void {
  let x = x0;
  let y = y0;
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;

  for (;;) {
    c.set(x, y, color);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

/** Dunkle Unterseite einer Fläche (Schatten). */
function underside(
  c: SpriteCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  c.fillEllipse(cx, cy + ry * 0.45, rx * 0.82, ry * 0.45, color);
}

/** Heller Glanz oben links (Licht von oben). */
function glint(
  c: SpriteCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  c.fillEllipse(cx - rx * 0.22, cy - ry * 0.38, rx * 0.4, ry * 0.28, color);
}

/** Rundes Auge mit Höhle, Iris und Glanzpunkt. */
function eye(c: SpriteCanvas, cx: number, cy: number, p: ModelPalette, r = 3): void {
  c.fillEllipse(cx, cy, r + 1, r + 1, p.outline);
  c.fillEllipse(cx, cy, r, r, p.accent);
  c.fillRect(cx - 1, cy - 1, 1, 1, p.light);
}

/** Zahnreihe: kurze Stifte mit Spitze. */
function teeth(
  c: SpriteCanvas,
  x: number,
  y: number,
  count: number,
  color: string,
  w = 3,
): void {
  for (let i = 0; i < count; i++) {
    const tx = x + i * (w + 1);
    c.fillRect(tx, y, w, 2, color);
    c.set(tx + Math.floor(w / 2), y + 2, color);
  }
}

/** Kleine Krallen an einer Pfote oder Klaue. */
function claws(c: SpriteCanvas, x: number, y: number, count: number, color: string): void {
  for (let i = 0; i < count; i++) {
    c.fillRect(x + i * 4, y, 2, 3, color);
    c.set(x + i * 4 - 1, y + 3, color);
  }
}

/** Punktmuster (Fell, Schuppen, Gestein) innerhalb einer Ellipse. */
function speckle(
  c: SpriteCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  step = 5,
): void {
  for (let y = -ry; y <= ry; y += step) {
    for (let x = -rx; x <= rx; x += step) {
      const nx = x / rx;
      const ny = y / ry;
      if (nx * nx + ny * ny > 0.7) continue;
      if (((Math.round(x / step) + Math.round(y / step)) & 1) !== 0) continue;
      c.fillRect(Math.round(cx + x), Math.round(cy + y), 2, 2, color);
    }
  }
}

// ---------------------------------------------------------------------------
// Archetypen
// ---------------------------------------------------------------------------

const drawBeast: ArchetypeBuilder = (c, p, o) => {
  // --- Schwanz (hinter dem Körper) ---
  if (o.rodent) {
    line(c, 70, 150, 24, 108, p.dark);
    line(c, 70, 152, 24, 110, p.dark);
    c.fillEllipse(22, 107, 4, 3, p.dark);
  } else {
    c.fillEllipse(48, 132, 18, 10, p.body);
    c.fillEllipse(34, 122, 14, 9, p.body);
    c.fillEllipse(24, 112, 10, 8, p.dark);
    c.fillEllipse(20, 106, 5, 4, p.light);
  }

  // --- Silhouette ---
  c.fillEllipse(84, 158, 34, 36, p.body); // Hinterlauf
  c.fillEllipse(122, 150, 58, 32, p.body); // Rumpf
  c.fillEllipse(154, 143, 30, 27, p.body); // Brust
  c.fillEllipse(176, 122, 20, 18, p.body); // Hals

  if (o.big) {
    c.fillEllipse(118, 146, 66, 38, p.body);
    c.fillEllipse(88, 154, 38, 40, p.body);
  }

  // --- Fellschattierung ---
  underside(c, 122, 150, 58, 32, p.dark);
  underside(c, 84, 158, 34, 36, p.dark);
  glint(c, 120, 142, 52, 24, p.light);
  glint(c, 86, 148, 28, 28, p.light);

  // --- Mähne ---
  if (o.mane) {
    for (let i = 0; i < 8; i++) {
      const a = -1.3 + i * 0.36;
      const x = Math.round(174 + Math.cos(a) * 24);
      const y = Math.round(126 + Math.sin(a) * 22);
      c.fillEllipse(x, y, 6, 9, i % 2 === 0 ? p.dark : p.light);
    }
  }

  // --- Beine ---
  c.fillRect(68, 182, 14, 40, p.dark);
  c.fillRect(94, 184, 12, 38, p.body);
  c.fillRect(144, 184, 12, 38, p.body);
  c.fillRect(164, 180, 14, 42, p.dark);
  c.fillRect(94, 184, 3, 38, p.light);
  c.fillRect(144, 184, 3, 38, p.light);

  // --- Pfoten + Krallen ---
  c.fillRect(64, 220, 22, 7, p.dark);
  c.fillRect(92, 220, 16, 7, p.dark);
  c.fillRect(142, 220, 16, 7, p.dark);
  c.fillRect(162, 220, 22, 7, p.dark);
  claws(c, 67, 226, 4, p.light);
  claws(c, 95, 226, 3, p.light);
  claws(c, 145, 226, 3, p.light);
  claws(c, 165, 226, 4, p.light);

  // --- Kopf ---
  c.fillEllipse(198, 104, 26, 22, p.body);
  c.fillEllipse(220, 114, 16, 9, p.body);
  if (o.big) c.fillEllipse(200, 100, 28, 24, p.body);

  // Ohren
  if (o.rodent) {
    c.fillEllipse(184, 76, 13, 13, p.body);
    c.fillEllipse(202, 78, 12, 12, p.body);
    c.fillEllipse(184, 76, 7, 7, p.dark);
    c.fillEllipse(202, 78, 6, 6, p.dark);
  } else {
    c.fillEllipse(184, 78, 8, 14, p.body);
    c.fillEllipse(200, 80, 7, 12, p.body);
    c.fillEllipse(185, 80, 3, 8, p.dark);
    c.fillEllipse(200, 82, 3, 7, p.dark);
  }

  // Kopfschnitt
  underside(c, 198, 104, 26, 22, p.dark);
  glint(c, 196, 96, 20, 14, p.light);

  // --- Gesicht ---
  c.fillEllipse(220, 118, 12, 6, p.light); // helle Schnauzenunterseite
  c.fillEllipse(234, 112, 4, 4, p.outline); // Nase
  c.set(233, 111, p.light);
  c.fillRect(212, 120, 20, 2, p.outline); // Maul
  c.fillRect(226, 116, 2, 6, p.outline);
  teeth(c, 216, 122, 4, p.light, 2);
  if (o.rodent) {
    // Nagezähne
    c.fillRect(222, 122, 4, 8, p.light);
    c.fillRect(230, 121, 4, 7, p.light);
    // Schnurrhaare
    line(c, 220, 116, 240, 110, p.light);
    line(c, 220, 118, 242, 118, p.light);
    line(c, 220, 120, 240, 126, p.light);
  }
  // Auge + Braue
  c.fillRect(202, 94, 11, 3, p.dark);
  eye(c, 208, 100, p, 3);

  // --- Brustfell ---
  c.fillEllipse(158, 152, 14, 20, p.light);
  for (let i = 0; i < 3; i++) c.fillEllipse(158, 146 + i * 7, 10 - i * 2, 3, p.dark);

  // --- Optionen ---
  if (o.tusks) {
    c.fillRect(218, 122, 4, 10, p.light);
    c.fillRect(217, 132, 3, 3, p.light);
    c.fillRect(226, 121, 4, 9, p.light);
    c.fillRect(227, 130, 3, 3, p.light);
  }
  if (o.horns) {
    c.fillEllipse(188, 74, 6, 12, p.dark);
    c.fillEllipse(184, 62, 5, 10, p.dark);
    c.fillEllipse(181, 52, 4, 8, p.light);
    c.set(180, 46, p.light);
    c.fillEllipse(204, 76, 5, 10, p.dark);
    c.fillEllipse(207, 65, 4, 8, p.light);
  }
  if (o.antlers) {
    line(c, 190, 78, 186, 50, p.dark);
    line(c, 186, 56, 176, 44, p.light);
    line(c, 186, 52, 196, 40, p.light);
    line(c, 188, 64, 178, 58, p.light);
    line(c, 200, 78, 206, 52, p.dark);
    line(c, 206, 58, 216, 48, p.light);
    line(c, 206, 54, 198, 42, p.light);
    c.fillRect(188, 76, 8, 4, p.dark);
    c.fillRect(198, 76, 8, 4, p.dark);
  }
  if (o.spikes) {
    for (let i = 0; i < 5; i++) {
      const x = 86 + i * 16;
      const y = 118 - (i % 2) * 4;
      c.fillEllipse(x, y, 4, 9, p.accent);
      c.fillEllipse(x, y + 3, 3, 5, p.dark);
    }
  }
  if (o.spots) {
    const spots: [number, number, number][] = [
      [100, 140, 5],
      [118, 134, 4],
      [136, 144, 6],
      [92, 166, 4],
      [150, 156, 4],
      [164, 168, 3],
    ];
    for (const [x, y, r] of spots) c.fillEllipse(x, y, r, r * 0.8, p.dark);
  }
};

const drawHumanoid: ArchetypeBuilder = (c, p, o) => {
  // --- Umhang (hinter der Figur) ---
  if (o.cape) {
    c.fillEllipse(128, 156, 48, 48, p.dark);
    c.fillEllipse(128, 146, 40, 34, p.dark);
    c.fillEllipse(92, 196, 10, 8, p.dark);
    c.fillEllipse(164, 196, 10, 8, p.dark);
    c.fillEllipse(104, 124, 12, 8, p.accent);
    c.fillEllipse(152, 124, 12, 8, p.accent);
  }

  // --- Stab (hinter dem Arm) ---
  if (o.staff) {
    c.fillRect(164, 102, 4, 112, p.dark);
    c.fillRect(164, 102, 1, 112, p.body);
    c.fillEllipse(166, 92, 10, 10, p.accent);
    c.fillEllipse(163, 89, 4, 4, p.light);
    c.fillEllipse(158, 98, 3, 4, p.dark);
    c.fillEllipse(174, 98, 3, 4, p.dark);
  }

  // --- Beine + Füße ---
  c.fillRect(114, 176, 10, 34, p.dark);
  c.fillRect(132, 176, 10, 34, p.dark);
  c.fillEllipse(113, 212, 12, 6, p.outline);
  c.fillEllipse(139, 212, 12, 6, p.outline);

  // --- Robe ---
  for (let y = 0; y < 56; y++) {
    const half = 21 + Math.floor(y / 2.4);
    c.fillRect(128 - half, 148 + y, half * 2, 1, p.body);
    c.fillRect(128 + half - 9, 148 + y, 9, 1, p.dark);
  }
  // Saum, Falten, Lichtkante
  c.fillRect(88, 200, 80, 4, p.dark);
  c.fillRect(110, 158, 3, 42, p.dark);
  c.fillRect(126, 166, 3, 34, p.dark);
  c.fillRect(142, 162, 3, 38, p.dark);
  c.fillRect(106, 152, 3, 46, p.light);

  // --- Torso + Schultern ---
  c.fillEllipse(128, 136, 24, 28, p.body);
  c.fillEllipse(128, 122, 28, 14, p.body);
  glint(c, 128, 130, 20, 18, p.light);
  underside(c, 128, 136, 24, 28, p.dark);

  // --- Arme ---
  c.fillRect(96, 136, 11, 38, p.body);
  c.fillRect(149, 136, 11, 38, p.body);
  c.fillRect(96, 136, 3, 38, p.light);
  c.fillRect(149, 136, 3, 38, p.light);
  c.fillRect(105, 136, 2, 38, p.dark);
  c.fillRect(158, 136, 2, 38, p.dark);

  // Hände + Finger
  c.fillEllipse(101, 178, 7, 7, p.light);
  c.fillEllipse(155, 178, 7, 7, p.light);
  for (let i = 0; i < 3; i++) {
    c.fillRect(96 + i * 3, 183, 2, 4, p.light);
    c.fillRect(151 + i * 3, 183, 2, 4, p.light);
  }
  if (o.staff) c.fillEllipse(166, 170, 7, 7, p.light);

  // --- Gürtel ---
  c.fillRect(104, 158, 48, 6, p.accent);
  c.fillRect(124, 156, 10, 10, p.light);
  c.fillRect(127, 159, 4, 4, p.outline);

  // --- Kopf ---
  c.fillEllipse(128, 98, 20, 22, p.light);
  c.fillEllipse(107, 100, 4, 7, p.light);
  c.fillEllipse(149, 100, 4, 7, p.light);
  c.fillEllipse(128, 110, 13, 8, p.body); // Kinnschatten
  // Haare
  c.fillEllipse(128, 82, 21, 12, p.dark);
  c.fillEllipse(109, 90, 8, 10, p.dark);
  c.fillEllipse(147, 90, 8, 10, p.dark);
  if (o.elfEars) {
    // lange Spitzohren
    line(c, 110, 98, 94, 84, p.light);
    line(c, 109, 100, 93, 88, p.light);
    c.fillEllipse(91, 83, 3, 4, p.light);
    line(c, 146, 98, 162, 84, p.light);
    line(c, 147, 100, 163, 88, p.light);
    c.fillEllipse(165, 83, 3, 4, p.light);
  }
  // Augen + Brauen
  eye(c, 120, 96, p, 3);
  eye(c, 133, 96, p, 3);
  c.fillRect(117, 92, 9, 2, p.dark);
  c.fillRect(130, 92, 9, 2, p.dark);
  // Nase + Mund
  c.fillRect(127, 101, 3, 4, p.body);
  c.fillRect(123, 108, 10, 2, p.outline);

  // --- Gesichtsoptionen ---
  if (o.beard) {
    c.fillEllipse(128, 116, 11, 12, p.light);
    c.fillEllipse(128, 125, 7, 8, p.light);
    c.fillEllipse(122, 110, 4, 4, p.light);
    c.fillEllipse(134, 110, 4, 4, p.light);
  }
  if (o.fangs) {
    c.fillRect(123, 108, 2, 6, p.light);
    c.fillRect(131, 108, 2, 6, p.light);
  }

  // --- Kopfbedeckungen ---
  if (o.cap) {
    // breiter Pilzhut mit Lamellen und Punkten
    c.fillEllipse(128, 76, 40, 16, p.body);
    c.fillEllipse(128, 66, 44, 24, p.body);
    underside(c, 128, 66, 44, 24, p.dark);
    for (let i = 0; i < 6; i++) c.fillRect(108 + i * 8, 78, 4, 5, p.dark);
    c.fillEllipse(106, 62, 6, 5, p.light);
    c.fillEllipse(128, 54, 7, 6, p.light);
    c.fillEllipse(150, 64, 6, 5, p.light);
    c.fillEllipse(118, 72, 4, 3, p.light);
    c.fillEllipse(140, 74, 4, 3, p.light);
  }
  if (o.hat) {
    c.fillEllipse(128, 76, 30, 6, p.dark);
    for (let y = 0; y < 34; y++) {
      const half = Math.max(2, 15 - Math.floor(y / 2.2));
      const bend = Math.floor(y / 9);
      c.fillRect(128 - half + bend * 4, 74 - y, half * 2, 1, p.dark);
    }
    c.fillRect(114, 68, 28, 4, p.accent);
    c.fillRect(136, 66, 12, 7, p.accent);
  }
  if (o.crown) {
    c.fillRect(110, 70, 36, 7, p.accent);
    c.fillRect(110, 60, 6, 12, p.accent);
    c.fillRect(120, 56, 6, 16, p.accent);
    c.fillRect(130, 56, 6, 16, p.accent);
    c.fillRect(140, 60, 6, 12, p.accent);
    c.fillRect(122, 60, 2, 2, p.light);
    c.fillRect(132, 60, 2, 2, p.light);
    c.fillRect(112, 64, 2, 2, p.light);
    c.fillRect(142, 64, 2, 2, p.light);
  }
  if (o.horns) {
    c.fillEllipse(108, 78, 5, 12, p.dark);
    c.fillEllipse(104, 66, 4, 9, p.light);
    c.fillEllipse(148, 78, 5, 12, p.dark);
    c.fillEllipse(152, 66, 4, 9, p.light);
  }
  if (o.antlers) {
    line(c, 112, 78, 104, 48, p.dark);
    line(c, 104, 54, 94, 44, p.light);
    line(c, 104, 50, 114, 40, p.light);
    line(c, 144, 78, 152, 48, p.dark);
    line(c, 152, 54, 162, 44, p.light);
    line(c, 152, 50, 142, 40, p.light);
  }
};

const drawUndead: ArchetypeBuilder = (c, p, o) => {
  // --- Zerfetzter Umhang ---
  if (o.tattered) {
    c.fillEllipse(128, 130, 42, 38, p.dark);
    c.fillEllipse(128, 86, 26, 24, p.dark); // Kapuze
    for (let i = 0; i < 12; i++) {
      const x = 90 + i * 7;
      const len = 16 + ((i * 5) % 5) * 6;
      c.fillRect(x, 150, 6, len, p.dark);
      c.fillEllipse(x + 3, 150 + len, 3, 4, p.dark);
    }
    c.fillRect(104, 150, 3, 20, p.body);
    c.fillRect(148, 150, 3, 26, p.body);
  }

  // --- Becken + Beine ---
  c.fillEllipse(128, 172, 18, 10, p.light);
  c.fillEllipse(122, 172, 4, 4, p.dark);
  c.fillEllipse(134, 172, 4, 4, p.dark);
  c.fillRect(116, 178, 7, 26, p.light);
  c.fillRect(133, 178, 7, 26, p.light);
  c.fillEllipse(119, 206, 5, 5, p.body);
  c.fillEllipse(136, 206, 5, 5, p.body);
  c.fillRect(112, 208, 7, 22, p.light);
  c.fillRect(137, 208, 7, 22, p.light);
  c.fillEllipse(114, 232, 11, 5, p.light);
  c.fillEllipse(142, 232, 11, 5, p.light);

  // --- Wirbelsäule ---
  for (let i = 0; i < 6; i++) {
    c.fillEllipse(128, 158 - i * 7, 4, 3, i % 2 ? p.body : p.light);
  }

  // --- Rippen ---
  c.fillRect(127, 112, 3, 34, p.light); // Brustbein
  for (let i = 0; i < 4; i++) {
    const w = 20 - i * 3;
    c.fillEllipse(128, 116 + i * 7, w, 3, p.light);
    c.fillEllipse(128, 119 + i * 7, w - 5, 2, p.dark);
  }

  // --- Arme ---
  // links hängend
  c.fillRect(100, 116, 7, 26, p.light);
  c.fillEllipse(103, 144, 5, 5, p.body);
  c.fillRect(97, 146, 7, 24, p.light);
  c.fillEllipse(100, 172, 7, 5, p.light);
  claws(c, 94, 174, 3, p.light);
  // rechts erhoben
  c.fillRect(148, 116, 7, 26, p.light);
  c.fillEllipse(151, 144, 5, 5, p.body);
  for (let i = 0; i < 6; i++) c.fillRect(154 + i * 2, 138 - i * 5, 6, 5, p.light);
  c.fillEllipse(166, 106, 7, 6, p.light);
  for (let i = 0; i < 3; i++) {
    c.fillRect(162 + i * 3, 96, 2, 6, p.light);
    c.set(162 + i * 3, 94, p.light);
  }
  // Schulterblätter
  c.fillEllipse(102, 114, 8, 5, p.light);
  c.fillEllipse(154, 114, 8, 5, p.light);

  // --- Schädel ---
  c.fillEllipse(128, 88, 18, 16, p.light);
  c.fillEllipse(128, 100, 11, 7, p.light);
  underside(c, 128, 88, 18, 16, p.body);
  // Augenhöhlen + Glühen
  c.fillEllipse(121, 88, 6, 5, p.outline);
  c.fillEllipse(135, 88, 6, 5, p.outline);
  c.fillEllipse(121, 88, 3, 3, p.accent);
  c.fillEllipse(135, 88, 3, 3, p.accent);
  c.set(120, 87, p.light);
  c.set(134, 87, p.light);
  // Nase + Zähne
  c.fillRect(127, 95, 3, 3, p.outline);
  c.fillRect(121, 101, 15, 2, p.outline);
  for (let i = 0; i < 5; i++) c.fillRect(121 + i * 3, 101, 1, 4, p.light);
  // Riss im Schädel
  line(c, 138, 78, 132, 86, p.outline);

  // --- Krone ---
  if (o.crown) {
    c.fillRect(111, 68, 34, 6, p.accent);
    for (let i = 0; i < 5; i++) {
      const h = i % 2 === 0 ? 10 : 6;
      c.fillRect(111 + i * 8, 68 - h, 5, h, p.accent);
    }
    c.fillRect(114, 62, 2, 2, p.light);
    c.fillRect(130, 58, 2, 2, p.light);
    c.fillRect(138, 62, 2, 2, p.light);
  }
};

const drawInsect: ArchetypeBuilder = (c, p, o) => {
  const legs = o.legs ?? 8;

  // --- Beine (hinter dem Körper) ---
  for (let i = 0; i < legs / 2; i++) {
    const y = 118 + i * 15;
    const len = 26 + i * 7;
    // links
    c.fillRect(110 - len, y, len, 4, p.dark);
    c.fillRect(110 - len, y, 4, 18 + i * 4, p.dark);
    c.fillRect(109 - len, y + 16 + i * 4, 3, 3, p.light);
    // rechts
    c.fillRect(146, y, len, 4, p.dark);
    c.fillRect(146 + len - 4, y, 4, 18 + i * 4, p.dark);
    c.fillRect(146 + len - 3, y + 16 + i * 4, 3, 3, p.light);
  }

  // --- Hinterleib ---
  c.fillEllipse(128, 168, 44, 36, p.body);
  underside(c, 128, 168, 44, 36, p.dark);
  glint(c, 128, 158, 38, 28, p.light);
  for (let i = 0; i < 3; i++) c.fillEllipse(128, 152 + i * 13, 37 - i * 4, 3, p.dark);
  // Muster
  c.fillEllipse(128, 168, 12, 9, p.accent);
  c.fillEllipse(128, 168, 6, 5, p.dark);
  c.fillEllipse(128, 166, 2, 2, p.light);

  // --- Brustkorb ---
  c.fillEllipse(128, 126, 30, 24, p.dark);
  c.fillEllipse(128, 120, 24, 16, p.body);
  glint(c, 128, 118, 20, 12, p.light);

  // --- Kopf ---
  c.fillEllipse(128, 100, 20, 16, p.body);
  underside(c, 128, 100, 20, 16, p.dark);
  glint(c, 128, 96, 16, 10, p.light);
  // Facettenaugen
  c.fillEllipse(119, 98, 7, 6, p.accent);
  c.fillEllipse(137, 98, 7, 6, p.accent);
  c.fillEllipse(117, 96, 3, 3, p.light);
  c.fillEllipse(135, 96, 3, 3, p.light);
  c.fillRect(121, 99, 2, 2, p.outline);
  c.fillRect(137, 100, 2, 2, p.outline);
  // Fühler
  line(c, 114, 88, 102, 72, p.dark);
  line(c, 102, 72, 92, 74, p.light);
  line(c, 142, 88, 154, 72, p.dark);
  line(c, 154, 72, 164, 74, p.light);
  // Mandibeln
  c.fillRect(120, 112, 4, 9, p.light);
  c.fillRect(132, 112, 4, 9, p.light);
  c.set(119, 120, p.light);
  c.set(136, 120, p.light);

  // --- Scheren ---
  if (o.pincers) {
    c.fillEllipse(112, 130, 12, 8, p.light);
    c.fillEllipse(103, 136, 9, 6, p.light);
    c.fillEllipse(98, 144, 5, 4, p.light);
    c.fillEllipse(108, 136, 5, 4, p.dark);
    c.fillEllipse(144, 130, 12, 8, p.light);
    c.fillEllipse(153, 136, 9, 6, p.light);
    c.fillEllipse(158, 144, 5, 4, p.light);
    c.fillEllipse(148, 136, 5, 4, p.dark);
  }
};

const drawDragon: ArchetypeBuilder = (c, p, o) => {
  // --- Flügel (hinter dem Körper) ---
  c.fillEllipse(86, 100, 40, 20, p.dark);
  c.fillEllipse(66, 82, 28, 14, p.dark);
  c.fillEllipse(96, 116, 28, 14, p.dark);
  c.fillEllipse(110, 130, 18, 14, p.dark); // Schulteransatz zum Körper
  // Adern
  line(c, 110, 124, 52, 70, p.body);
  line(c, 110, 124, 76, 66, p.body);
  line(c, 110, 124, 98, 68, p.body);
  line(c, 108, 120, 48, 92, p.body);
  line(c, 80, 88, 64, 76, p.body);
  // Flügelkrallen
  c.fillEllipse(50, 68, 4, 5, p.light);
  c.fillEllipse(74, 64, 3, 4, p.light);

  // --- Schwanz ---
  c.fillEllipse(74, 172, 20, 9, p.body);
  c.fillEllipse(54, 162, 16, 7, p.body);
  c.fillEllipse(38, 150, 12, 6, p.dark);
  c.fillEllipse(28, 140, 6, 4, p.light);
  for (let i = 0; i < 3; i++) c.fillEllipse(46 + i * 12, 152 - i * 6, 3, 6, p.accent);

  // --- Körper ---
  c.fillEllipse(118, 162, 52, 30, p.body);
  c.fillEllipse(154, 140, 18, 22, p.body);
  c.fillEllipse(168, 118, 20, 18, p.body);
  if (o.big) {
    c.fillEllipse(116, 156, 58, 36, p.body);
    c.fillEllipse(156, 136, 22, 26, p.body);
  }

  // --- Schattierung ---
  underside(c, 118, 162, 52, 30, p.dark);
  glint(c, 116, 154, 46, 24, p.light);
  underside(c, 168, 118, 20, 18, p.dark);
  glint(c, 166, 114, 16, 12, p.light);
  // Bauchschuppen
  for (let i = 0; i < 4; i++) {
    c.fillEllipse(110 + i * 4, 178 - i * 5, 26 - i * 4, 2, p.light);
  }
  // Schuppenmuster
  speckle(c, 118, 162, 44, 24, p.dark, 8);

  // --- Beine ---
  c.fillRect(94, 184, 13, 30, p.dark);
  c.fillRect(134, 184, 13, 30, p.body);
  c.fillEllipse(98, 216, 12, 5, p.dark);
  c.fillEllipse(142, 216, 12, 5, p.body);
  claws(c, 90, 218, 3, p.light);
  claws(c, 136, 218, 3, p.light);

  // --- Rückenstacheln ---
  for (let i = 0; i < 5; i++) {
    c.fillEllipse(92 + i * 14, 134 - i * 3, 4, 9, p.accent);
    c.fillEllipse(92 + i * 14, 138 - i * 3, 3, 5, p.dark);
  }

  // --- Kopf ---
  c.fillEllipse(190, 102, 24, 15, p.body);
  c.fillEllipse(212, 108, 14, 8, p.body);
  if (o.big) {
    c.fillEllipse(190, 98, 28, 18, p.body);
    c.fillEllipse(216, 106, 16, 9, p.body);
  }
  underside(c, 190, 102, 24, 15, p.dark);
  glint(c, 188, 96, 20, 11, p.light);

  // Hörner
  c.fillEllipse(180, 84, 5, 12, p.light);
  c.fillEllipse(176, 74, 4, 8, p.light);
  c.fillEllipse(196, 86, 4, 10, p.light);
  // Auge + Braue
  c.fillRect(186, 92, 10, 3, p.dark);
  eye(c, 192, 98, p, 3);
  // Nase, Maul, Zähne
  c.fillEllipse(224, 104, 3, 3, p.outline);
  c.fillRect(202, 112, 24, 2, p.outline);
  teeth(c, 206, 114, 4, p.light, 2);

  if (o.spikes) {
    for (let i = 0; i < 3; i++) {
      c.fillEllipse(160 + i * 10, 128 - i * 6, 3, 8, p.accent);
    }
  }
};

const drawFlyer: ArchetypeBuilder = (c, p, o) => {
  // --- Flügel ---
  if (o.feathers) {
    // runde Federflügel (Eulen, Vögel)
    c.fillEllipse(86, 124, 34, 22, p.body);
    c.fillEllipse(170, 124, 34, 22, p.body);
    c.fillEllipse(64, 138, 20, 16, p.body);
    c.fillEllipse(192, 138, 20, 16, p.body);
    // Federschichten
    for (let i = 0; i < 4; i++) {
      c.fillEllipse(64 + i * 8, 142 + i * 2, 12, 8, p.dark);
      c.fillEllipse(192 - i * 8, 142 + i * 2, 12, 8, p.dark);
    }
    for (let i = 0; i < 3; i++) {
      c.fillEllipse(72 + i * 9, 132 + i * 2, 9, 6, p.light);
      c.fillEllipse(184 - i * 9, 132 + i * 2, 9, 6, p.light);
    }
  } else {
    c.fillEllipse(88, 122, 34, 16, p.dark);
    c.fillEllipse(168, 122, 34, 16, p.dark);
    c.fillEllipse(66, 134, 22, 12, p.dark);
    c.fillEllipse(190, 134, 22, 12, p.dark);
    if (o.big) {
      c.fillEllipse(84, 118, 40, 20, p.dark);
      c.fillEllipse(172, 118, 40, 20, p.dark);
    }
    // Adern
    line(c, 128, 128, 70, 116, p.body);
    line(c, 128, 128, 58, 132, p.body);
    line(c, 128, 128, 186, 116, p.body);
    line(c, 128, 128, 198, 132, p.body);
    line(c, 100, 120, 80, 140, p.body);
    line(c, 156, 120, 176, 140, p.body);
    // Flügelfinger-Spitzen
    c.fillEllipse(70, 116, 3, 3, p.light);
    c.fillEllipse(58, 132, 3, 3, p.light);
    c.fillEllipse(186, 116, 3, 3, p.light);
    c.fillEllipse(198, 132, 3, 3, p.light);
    // gezackter Saum
    for (let i = 0; i < 4; i++) {
      c.fillEllipse(70 + i * 8, 144 - (i % 2) * 4, 4, 5, p.dark);
      c.fillEllipse(186 - i * 8, 144 - (i % 2) * 4, 4, 5, p.dark);
    }
  }
  // Flügelkrallen
  c.fillEllipse(88, 106, 5, 9, p.body);
  c.fillEllipse(168, 106, 5, 9, p.body);
  c.fillEllipse(54, 128, 4, 6, p.light);
  c.fillEllipse(202, 128, 4, 6, p.light);

  // --- Körper ---
  c.fillEllipse(128, 146, 18, 28, p.body);
  if (o.big) c.fillEllipse(128, 144, 22, 32, p.body);
  underside(c, 128, 146, 18, 28, p.dark);
  glint(c, 128, 140, 14, 20, p.light);
  for (let i = 0; i < 3; i++) c.fillEllipse(128, 150 + i * 6, 10 - i * 2, 3, p.light);

  // --- Kopf ---
  c.fillEllipse(128, 112, 15, 12, p.body);
  if (o.big) c.fillEllipse(128, 110, 18, 14, p.body);
  glint(c, 128, 108, 11, 8, p.light);
  // Ohren
  c.fillEllipse(116, 96, 5, 12, p.body);
  c.fillEllipse(140, 96, 5, 12, p.body);
  c.fillEllipse(116, 98, 2, 7, p.dark);
  c.fillEllipse(140, 98, 2, 7, p.dark);
  // Augen (Eule: großer Gesichtsschleier)
  if (o.feathers) {
    c.fillEllipse(118, 108, 13, 13, p.light);
    c.fillEllipse(138, 108, 13, 13, p.light);
    c.fillEllipse(118, 108, 9, 9, p.accent);
    c.fillEllipse(138, 108, 9, 9, p.accent);
    c.fillEllipse(118, 108, 4, 4, p.outline);
    c.fillEllipse(138, 108, 4, 4, p.outline);
    c.set(115, 104, p.light);
    c.set(135, 104, p.light);
  } else {
    eye(c, 121, 110, p, 3);
    eye(c, 134, 110, p, 3);
  }
  // Mund
  c.fillRect(124, 119, 8, 2, p.outline);
  if (o.beak) {
    c.fillEllipse(128, 121, 4, 4, p.accent);
    c.set(128, 124, p.dark);
  }
  if (o.fangs) {
    c.fillRect(124, 121, 2, 4, p.light);
    c.fillRect(130, 121, 2, 4, p.light);
  }

  // --- Füße ---
  c.fillRect(124, 172, 3, 8, p.dark);
  c.fillRect(131, 172, 3, 8, p.dark);
  claws(c, 121, 180, 2, p.light);
  claws(c, 129, 180, 2, p.light);
};

const drawSpirit: ArchetypeBuilder = (c, p, o) => {
  // --- Aura (hinter dem Körper) ---
  c.fillEllipse(128, 124, 40, 42, p.dark);
  // weicher Dither-Saum
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const x = Math.round(128 + Math.cos(a) * 44);
    const y = Math.round(122 + Math.sin(a) * 42);
    if (i % 2 === 0) c.fillRect(x, y, 2, 2, p.dark);
  }

  // --- Körper ---
  c.fillEllipse(128, 122, 34, 36, p.body);
  c.fillEllipse(128, 150, 26, 24, p.body);
  c.fillEllipse(116, 166, 14, 22, p.body);
  c.fillEllipse(140, 164, 12, 20, p.body);
  c.fillEllipse(106, 174, 8, 16, p.body);
  c.fillEllipse(150, 174, 8, 14, p.body);
  // ausgefranste Zipfel
  c.fillEllipse(104, 188, 4, 9, p.dark);
  c.fillEllipse(128, 182, 5, 12, p.dark);
  c.fillEllipse(146, 186, 4, 8, p.dark);
  c.fillEllipse(118, 192, 3, 6, p.dark);

  // --- Heller Kern ---
  c.fillEllipse(128, 112, 20, 18, p.light);
  c.fillEllipse(128, 104, 12, 10, p.light);

  // --- Augen ---
  c.fillEllipse(118, 110, 7, 6, p.outline);
  c.fillEllipse(138, 110, 7, 6, p.outline);
  c.fillEllipse(118, 110, 5, 4, p.accent);
  c.fillEllipse(138, 110, 5, 4, p.accent);
  c.fillRect(116, 108, 2, 2, p.light);
  c.fillRect(136, 108, 2, 2, p.light);

  // --- Mund ---
  c.fillEllipse(128, 128, 6, 4, p.outline);
  c.fillEllipse(128, 131, 4, 2, p.dark);

  // --- Irrlichter ---
  c.fillEllipse(96, 96, 3, 3, p.accent);
  c.fillEllipse(162, 90, 2, 2, p.light);
  c.fillEllipse(168, 142, 3, 3, p.accent);
  c.fillEllipse(88, 146, 2, 2, p.light);
  c.fillEllipse(94, 120, 2, 2, p.light);

  if (o.glow) {
    // Heiligenschein
    c.fillEllipse(128, 82, 14, 4, p.accent);
    c.fillEllipse(128, 80, 8, 2, p.light);
    // Funkenkranz
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const x = Math.round(128 + Math.cos(a) * 52);
      const y = Math.round(120 + Math.sin(a) * 50);
      c.fillRect(x, y, 2, 2, i % 2 ? p.accent : p.light);
    }
  }
};

const drawBlob: ArchetypeBuilder = (c, p) => {
  // Pfütze
  c.fillEllipse(128, 198, 62, 13, p.dark);

  // Körper
  c.fillEllipse(128, 158, 54, 44, p.body);
  c.fillEllipse(98, 148, 26, 22, p.body);
  c.fillEllipse(158, 150, 24, 20, p.body);
  c.fillEllipse(128, 126, 34, 22, p.body);

  // Schattierung
  underside(c, 128, 158, 54, 44, p.dark);
  glint(c, 128, 146, 44, 30, p.light);
  c.fillEllipse(106, 132, 12, 8, p.light);
  c.fillEllipse(150, 136, 8, 6, p.light);

  // Blasen
  c.fillEllipse(104, 174, 9, 6, p.dark);
  c.fillEllipse(140, 182, 11, 7, p.dark);
  c.fillEllipse(152, 162, 6, 4, p.dark);
  c.fillEllipse(116, 158, 5, 4, p.light);
  c.fillEllipse(144, 150, 4, 3, p.light);

  // Tropfen
  c.fillEllipse(92, 194, 5, 8, p.body);
  c.fillEllipse(166, 202, 4, 6, p.body);
  c.fillEllipse(92, 202, 3, 4, p.dark);
  c.fillEllipse(166, 208, 2, 3, p.dark);

  // Augen
  c.fillEllipse(112, 142, 9, 8, p.outline);
  c.fillEllipse(142, 142, 9, 8, p.outline);
  c.fillEllipse(112, 142, 6, 5, p.accent);
  c.fillEllipse(142, 142, 6, 5, p.accent);
  c.fillRect(109, 139, 2, 2, p.light);
  c.fillRect(139, 139, 2, 2, p.light);

  // Mund
  c.fillEllipse(128, 162, 14, 7, p.outline);
  c.fillEllipse(128, 164, 10, 4, p.dark);
  c.fillRect(120, 158, 3, 5, p.light);
  c.fillRect(133, 158, 3, 5, p.light);
};

const drawConstruct: ArchetypeBuilder = (c, p, o) => {
  // --- Beine ---
  c.fillRect(104, 186, 22, 32, p.dark);
  c.fillRect(130, 186, 22, 32, p.dark);
  c.fillRect(104, 186, 6, 32, p.body);
  c.fillRect(130, 186, 6, 32, p.body);
  // Füße
  c.fillEllipse(114, 220, 17, 7, p.body);
  c.fillEllipse(142, 220, 17, 7, p.body);
  underside(c, 114, 220, 17, 7, p.dark);
  underside(c, 142, 220, 17, 7, p.dark);

  // --- Arme ---
  c.fillRect(74, 132, 18, 50, p.body);
  c.fillRect(164, 132, 18, 50, p.body);
  c.fillRect(74, 132, 5, 50, p.light);
  c.fillRect(164, 132, 5, 50, p.light);
  c.fillRect(87, 132, 5, 50, p.dark);
  c.fillRect(177, 132, 5, 50, p.dark);

  // Fäuste
  c.fillEllipse(83, 186, 14, 12, p.body);
  c.fillEllipse(173, 186, 14, 12, p.body);
  underside(c, 83, 186, 14, 12, p.dark);
  underside(c, 173, 186, 14, 12, p.dark);
  for (let i = 0; i < 3; i++) {
    c.fillRect(72 + i * 8, 192, 5, 4, p.dark);
    c.fillRect(162 + i * 8, 192, 5, 4, p.dark);
  }

  // --- Schultern ---
  c.fillEllipse(100, 128, 16, 12, p.body);
  c.fillEllipse(156, 128, 16, 12, p.body);
  glint(c, 100, 126, 13, 9, p.light);
  glint(c, 156, 126, 13, 9, p.light);

  // --- Körper ---
  c.fillEllipse(128, 152, 44, 38, p.body);
  if (o.big) c.fillEllipse(128, 146, 50, 44, p.body);
  underside(c, 128, 152, 44, 38, p.dark);
  glint(c, 128, 142, 38, 28, p.light);
  // Gesteinsporen
  speckle(c, 128, 152, 40, 34, p.dark, 9);

  // --- Kopf ---
  c.fillEllipse(128, 100, 24, 20, p.body);
  if (o.big) c.fillEllipse(128, 96, 28, 24, p.body);
  underside(c, 128, 100, 24, 20, p.dark);
  glint(c, 126, 94, 20, 13, p.light);

  // --- Augen ---
  c.fillRect(115, 98, 9, 5, p.accent);
  c.fillRect(132, 98, 9, 5, p.accent);
  c.fillRect(117, 99, 3, 2, p.light);
  c.fillRect(134, 99, 3, 2, p.light);
  c.fillRect(113, 94, 13, 3, p.dark);
  c.fillRect(130, 94, 13, 3, p.dark);

  // --- Mund ---
  c.fillRect(118, 109, 20, 3, p.outline);
  for (let i = 0; i < 5; i++) c.fillRect(119 + i * 4, 109, 2, 5, p.light);

  // --- Steinrisse ---
  line(c, 128, 84, 134, 92, p.outline);
  line(c, 134, 92, 127, 98, p.outline);
  line(c, 108, 148, 118, 160, p.outline);
  line(c, 118, 160, 112, 172, p.outline);
  line(c, 146, 150, 152, 164, p.outline);

  // --- Rüstungsplatten ---
  c.fillRect(112, 132, 32, 10, p.light);
  c.fillRect(120, 150, 18, 8, p.dark);
  c.fillRect(108, 166, 40, 6, p.dark);
  for (const [x, y] of [
    [114, 134],
    [140, 134],
    [114, 140],
    [140, 140],
  ] as const) {
    c.fillRect(x, y, 2, 2, p.outline);
  }

  // --- Runen-Kern ---
  c.fillEllipse(128, 148, 8, 10, p.accent);
  c.fillEllipse(128, 148, 4, 6, p.light);
  c.fillRect(127, 142, 2, 12, p.outline);
  c.fillRect(123, 147, 10, 2, p.outline);

  // --- Moos / Verwitterung ---
  c.fillEllipse(108, 182, 8, 4, p.accent);
  c.fillEllipse(150, 184, 6, 3, p.accent);
};

const drawToad: ArchetypeBuilder = (c, p, o) => {
  // --- Hinterbeine (gedrungen, seitlich) ---
  c.fillEllipse(72, 186, 28, 20, p.dark);
  c.fillEllipse(184, 186, 28, 20, p.dark);
  for (let i = 0; i < 3; i++) {
    c.fillEllipse(46 + i * 9, 196, 5, 4, p.body);
    c.fillEllipse(188 + i * 9, 196, 5, 4, p.body);
    c.fillEllipse(46 + i * 9, 199, 4, 3, p.light);
    c.fillEllipse(188 + i * 9, 199, 4, 3, p.light);
  }

  // --- Bauch ---
  c.fillEllipse(128, 180, 50, 30, p.light);
  c.fillEllipse(128, 188, 40, 18, p.light);

  // --- Rumpf ---
  c.fillEllipse(128, 162, 58, 42, p.body);
  underside(c, 128, 162, 58, 42, p.dark);
  glint(c, 128, 152, 48, 30, p.light);

  // --- Vorderbeine ---
  c.fillEllipse(86, 178, 14, 20, p.body);
  c.fillEllipse(170, 178, 14, 20, p.body);
  underside(c, 86, 178, 14, 20, p.dark);
  underside(c, 170, 178, 14, 20, p.dark);
  for (let i = 0; i < 3; i++) {
    c.fillEllipse(72 + i * 7, 190, 4, 3, p.light);
    c.fillEllipse(176 + i * 7, 190, 4, 3, p.light);
  }

  // --- Kopf ---
  c.fillEllipse(128, 136, 48, 30, p.body);
  glint(c, 128, 130, 40, 22, p.light);

  // --- Augenwülste + Augen (oben auf dem Kopf) ---
  c.fillEllipse(104, 118, 17, 15, p.body);
  c.fillEllipse(152, 118, 17, 15, p.body);
  c.fillEllipse(104, 118, 12, 11, p.accent);
  c.fillEllipse(152, 118, 12, 11, p.accent);
  c.fillEllipse(104, 118, 8, 4, p.outline);
  c.fillEllipse(152, 118, 8, 4, p.outline);
  c.set(100, 114, p.light);
  c.set(148, 114, p.light);
  // Lider
  c.fillEllipse(104, 107, 14, 5, p.dark);
  c.fillEllipse(152, 107, 14, 5, p.dark);

  // --- Breites Maul ---
  c.fillRect(88, 150, 80, 3, p.outline);
  c.fillEllipse(128, 154, 38, 5, p.dark);
  c.fillEllipse(88, 150, 5, 5, p.body);
  c.fillEllipse(168, 150, 5, 5, p.body);

  // --- Warzen ---
  const warts: [number, number, number][] = [
    [108, 142, 4],
    [126, 134, 3],
    [146, 140, 4],
    [98, 158, 3],
    [160, 158, 4],
    [118, 172, 3],
    [140, 174, 4],
    [112, 186, 3],
    [150, 188, 3],
    [124, 168, 3],
  ];
  for (const [x, y, r] of warts) {
    c.fillEllipse(x, y, r, r, p.dark);
    c.fillEllipse(x - 1, y - 1, Math.max(1, r - 2), Math.max(1, r - 2), p.light);
  }

  // --- Flecken ---
  if (o.spots) {
    const spots: [number, number, number][] = [
      [112, 162, 7],
      [146, 166, 8],
      [124, 178, 6],
      [96, 144, 5],
      [162, 146, 5],
    ];
    for (const [x, y, r] of spots) c.fillEllipse(x, y, r, r * 0.8, p.dark);
  }
};

const drawLeech: ArchetypeBuilder = (c, p) => {
  // --- Saugnapf am Schwanzende ---
  c.fillEllipse(48, 152, 16, 14, p.dark);
  c.fillEllipse(48, 152, 9, 8, p.body);

  // --- Gewundener, segmentierter Körper ---
  const path: [number, number, number][] = [
    [62, 150, 12],
    [78, 158, 14],
    [98, 164, 15],
    [120, 162, 16],
    [142, 156, 16],
    [160, 146, 15],
    [174, 134, 13],
    [184, 122, 11],
  ];
  for (const [x, y, r] of path) c.fillEllipse(x, y, r, r * 0.85, p.body);

  for (let i = 0; i < path.length; i++) {
    const [x, y, r] = path[i];
    // Unterseite dunkler, Rücken heller
    c.fillEllipse(x, y + r * 0.45, r * 0.65, r * 0.35, p.dark);
    c.fillEllipse(x - 2, y - r * 0.5, r * 0.45, r * 0.2, p.light);
    // Segmentfurche
    if (i < path.length - 1) {
      for (let dy = -r + 3; dy <= r - 3; dy++) {
        const half = Math.sqrt(Math.max(0, 1 - (dy / r) ** 2)) * r;
        if (half < 3) continue;
        c.set(x + 2, y + dy, p.dark);
        c.set(x + 3, y + dy, p.dark);
      }
    }
    // Rückenpunkte
    if (i % 2 === 0) c.fillEllipse(x, y - r * 0.65, 3, 2, p.dark);
  }

  // --- Vorderer Saugnapf / Mund ---
  c.fillEllipse(196, 112, 14, 12, p.body);
  underside(c, 196, 112, 14, 12, p.dark);
  c.fillEllipse(196, 112, 9, 8, p.dark);
  c.fillEllipse(196, 112, 5, 4, p.accent);
  // Zahnkranz
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.set(Math.round(196 + Math.cos(a) * 7), Math.round(112 + Math.sin(a) * 6), p.light);
  }
  // kleine Augenpunkte
  c.fillRect(176, 128, 2, 2, p.accent);
  c.fillRect(180, 134, 2, 2, p.accent);
};

const drawScroll: ArchetypeBuilder = (c, p, o) => {
  // --- Dunkle Aura hinter der Rolle ---
  c.fillEllipse(128, 136, 78, 54, p.dark);

  // --- Pergament ---
  c.fillRect(62, 102, 132, 66, p.body);
  c.fillEllipse(128, 102, 66, 7, p.body);
  c.fillEllipse(128, 168, 66, 7, p.body);

  // --- zerrissener Saum ---
  if (o.tattered) {
    for (let i = 0; i < 11; i++) {
      const x = 64 + i * 12;
      const h = 4 + ((i * 7) % 3) * 5;
      c.fillRect(x, 164, 8, h, p.body);
      c.fillEllipse(x + 4, 164 + h, 3, 3, p.body);
    }
  }

  // --- Schattierung ---
  underside(c, 128, 134, 66, 34, p.dark);
  glint(c, 128, 124, 56, 24, p.light);

  // --- Rollen links/rechts ---
  c.fillRect(50, 94, 14, 80, p.dark);
  c.fillRect(194, 94, 14, 80, p.dark);
  c.fillRect(50, 94, 4, 80, p.body);
  c.fillRect(194, 94, 4, 80, p.body);
  c.fillEllipse(57, 94, 9, 6, p.light);
  c.fillEllipse(57, 174, 9, 6, p.light);
  c.fillEllipse(201, 94, 9, 6, p.light);
  c.fillEllipse(201, 174, 9, 6, p.light);

  // --- Beschriftung ---
  for (let i = 0; i < 5; i++) {
    c.fillRect(76, 114 + i * 10, 32 + ((i * 11) % 4) * 8, 3, p.dark);
    c.fillRect(154, 118 + i * 10, 24 + ((i * 7) % 3) * 6, 2, p.dark);
  }

  // --- Leuchtende Glyphen ---
  const glyphs: [number, number][] = [
    [84, 120],
    [92, 140],
    [88, 154],
    [166, 126],
    [172, 148],
    [160, 158],
  ];
  for (const [x, y] of glyphs) {
    c.fillRect(x, y, 4, 1, p.accent);
    c.fillRect(x + 1, y - 3, 1, 7, p.accent);
    c.set(x, y + 3, p.accent);
  }

  // --- Gesicht ---
  c.fillEllipse(112, 138, 10, 8, p.outline);
  c.fillEllipse(144, 138, 10, 8, p.outline);
  c.fillEllipse(112, 138, 6, 5, p.accent);
  c.fillEllipse(144, 138, 6, 5, p.accent);
  c.set(109, 135, p.light);
  c.set(141, 135, p.light);
  // zackiger Mund
  for (let i = 0; i < 5; i++) {
    c.fillRect(116 + i * 6, 152 + (i % 2) * 2, 5, 2, p.outline);
  }
};

const drawSerpent: ArchetypeBuilder = (c, p, o) => {
  // --- Körperwindung ---
  const path: [number, number, number][] = [
    [44, 206, 8],
    [58, 196, 10],
    [76, 190, 12],
    [98, 194, 14],
    [120, 190, 15],
    [142, 180, 14],
    [158, 164, 13],
    [164, 146, 12],
    [156, 130, 12],
    [142, 120, 12],
    [130, 108, 11],
  ];
  // eingerollte Schwanzspitze
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 1.6;
    c.fillEllipse(Math.round(66 + Math.cos(a) * 16), Math.round(208 + Math.sin(a) * 12), 6, 5, p.body);
  }
  c.fillEllipse(48, 214, 4, 3, p.dark);
  for (const [x, y, r0] of path) {
    const r = o.big ? r0 + 3 : r0;
    c.fillEllipse(x, y, r, r * 0.85, p.body);
  }

  // --- Schattierung, Bauchschienen, Rautenmuster ---
  for (let i = 0; i < path.length; i++) {
    const [x, y, r0] = path[i];
    const r = o.big ? r0 + 3 : r0;
    c.fillEllipse(x, y + r * 0.45, r * 0.7, r * 0.3, p.dark);
    c.fillEllipse(x - 2, y - r * 0.45, r * 0.5, r * 0.22, p.light);
    if (i % 2 === 0) c.fillRect(x - 4, y + Math.round(r * 0.45), 9, 2, p.light);
    if (i % 2 === 1) {
      c.fillEllipse(x, y - 2, 6, 5, p.dark);
      c.fillEllipse(x, y - 3, 3, 2, p.light);
    }
  }

  // --- Kobra-Haube ---
  if (o.hood) {
    c.fillEllipse(132, 100, 30, 24, p.dark);
    c.fillEllipse(132, 100, 25, 18, p.body);
    c.fillEllipse(132, 92, 18, 8, p.light);
    for (let i = 0; i < 3; i++) {
      line(c, 132, 104, 114 + i * 6, 92 + i * 2, p.dark);
      line(c, 132, 104, 150 - i * 6, 92 + i * 2, p.dark);
    }
  }

  // --- Kopf ---
  c.fillEllipse(138, 94, 18, 12, p.body);
  if (o.big) c.fillEllipse(138, 92, 21, 14, p.body);
  underside(c, 138, 94, 18, 12, p.dark);
  glint(c, 138, 90, 14, 8, p.light);

  // Augen
  eye(c, 132, 90, p, 3);
  eye(c, 146, 90, p, 3);
  // Giftzähne
  c.fillRect(150, 98, 2, 5, p.light);
  c.fillRect(144, 98, 2, 4, p.light);
  // gespaltene Zunge
  c.fillRect(154, 102, 8, 1, p.accent);
  c.set(162, 100, p.accent);
  c.set(162, 104, p.accent);
  // Nasenlöcher
  c.set(152, 92, p.outline);
  c.set(148, 92, p.outline);
};

const drawSwarm: ArchetypeBuilder = (c, p) => {
  // --- Schwarmwolke (Dither) ---
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const rad = 24 + (i % 5) * 12;
    const x = Math.round(128 + Math.cos(a) * rad * 1.2);
    const y = Math.round(138 + Math.sin(a) * rad * 0.8);
    c.fillRect(x, y, 2, 2, i % 3 === 0 ? p.dark : p.light);
  }

  // --- Einzelne Mücken ---
  const bugs: [number, number, boolean][] = [
    [92, 118, false],
    [150, 100, true],
    [172, 148, false],
    [108, 168, true],
    [78, 150, false],
    [142, 184, false],
    [192, 116, false],
    [124, 138, true],
  ];
  for (const [x, y, big] of bugs) {
    const w = big ? 8 : 6;
    // Flügel
    c.fillEllipse(x - w, y - 7, w, 3, p.light);
    c.fillEllipse(x + w, y - 7, w, 3, p.light);
    c.fillEllipse(x - w, y - 5, w - 2, 2, p.dark);
    c.fillEllipse(x + w, y - 5, w - 2, 2, p.dark);
    // Körper
    c.fillEllipse(x, y, big ? 5 : 4, big ? 4 : 3, p.body);
    c.fillEllipse(x - 3, y + 1, 3, 2, p.dark);
    // Stechrüssel
    c.fillRect(x + 4, y + 1, 7, 1, p.dark);
    c.set(x + 11, y + 2, p.dark);
    // Beine
    c.set(x - 1, y + 3, p.dark);
    c.set(x + 1, y + 3, p.dark);
    // Augen
    if (big) c.set(x + 2, y - 1, p.accent);
  }
};

const drawLizard: ArchetypeBuilder = (c, p, o) => {
  // --- Schwanz (hinter dem Körper) ---
  c.fillEllipse(72, 176, 26, 12, p.body);
  c.fillEllipse(50, 168, 20, 9, p.body);
  c.fillEllipse(32, 158, 14, 7, p.dark);
  c.fillEllipse(20, 150, 7, 4, p.light);
  for (let i = 0; i < 4; i++) c.fillEllipse(40 + i * 11, 154 - i * 3, 3, 6, p.accent);

  // --- Hinterbeine ---
  c.fillEllipse(86, 190, 18, 14, p.dark);
  c.fillRect(80, 198, 10, 16, p.dark);
  for (let i = 0; i < 3; i++) {
    c.fillRect(70 + i * 7, 212, 6, 4, p.dark);
    c.set(70 + i * 7, 216, p.light);
  }

  // --- Rumpf ---
  c.fillEllipse(122, 170, 62, 30, p.body);
  underside(c, 122, 170, 62, 30, p.dark);
  glint(c, 122, 160, 54, 22, p.light);
  // Bauchschuppen
  for (let i = 0; i < 5; i++) c.fillEllipse(104 + i * 8, 186 - i * 2, 24 - i * 3, 2, p.light);
  // Schuppenmuster
  speckle(c, 122, 170, 52, 22, p.dark, 8);
  // Rückenschuppen
  for (let i = 0; i < 6; i++) {
    c.fillEllipse(80 + i * 14, 151 - Math.abs(i - 2) * 2, 4, 6, p.accent);
    c.fillEllipse(80 + i * 14, 153 - Math.abs(i - 2) * 2, 3, 4, p.dark);
  }

  // --- Hals + Kopf ---
  c.fillEllipse(158, 148, 16, 18, p.body);
  c.fillEllipse(180, 136, 24, 15, p.body);
  const snoutX = o.longSnout ? 214 : 206;
  const snoutRx = o.longSnout ? 26 : 16;
  c.fillEllipse(snoutX, 139, snoutRx, o.longSnout ? 8 : 9, p.body);
  // Schattierung
  underside(c, 180, 136, 24, 15, p.dark);
  glint(c, 180, 130, 20, 11, p.light);
  // Braue + Auge
  c.fillRect(178, 127, 10, 3, p.dark);
  eye(c, 184, 133, p, 3);
  // Nüster
  c.fillEllipse(snoutX + snoutRx - 6, 136, 3, 2, p.outline);
  // Maul + Zähne
  const mouthX = o.longSnout ? 196 : 192;
  const mouthW = o.longSnout ? 42 : 28;
  c.fillRect(mouthX, 143, mouthW, 2, p.outline);
  teeth(c, mouthX + 4, 145, o.longSnout ? 7 : 4, p.light, 2);

  // --- Vorderbeine ---
  c.fillEllipse(148, 190, 18, 14, p.body);
  c.fillRect(144, 198, 10, 16, p.body);
  for (let i = 0; i < 3; i++) {
    c.fillRect(136 + i * 7, 212, 6, 4, p.body);
    c.set(136 + i * 7, 216, p.light);
  }

  // --- Kamm (Krokodil) ---
  if (o.spikes) {
    for (let i = 0; i < 6; i++) {
      c.fillEllipse(90 + i * 13, 141 - Math.abs(i - 3), 5, 9, p.dark);
    }
  }

  // --- Flecken ---
  if (o.spots) {
    const spots: [number, number, number][] = [
      [100, 160, 5],
      [124, 156, 4],
      [146, 162, 5],
      [112, 178, 4],
      [138, 180, 4],
      [166, 150, 3],
    ];
    for (const [x, y, r] of spots) c.fillEllipse(x, y, r, r * 0.7, p.accent);
  }
};

const drawHydra: ArchetypeBuilder = (c, p, o) => {
  // --- Schwanz ---
  c.fillEllipse(66, 190, 24, 11, p.body);
  c.fillEllipse(44, 182, 18, 8, p.body);
  c.fillEllipse(26, 172, 12, 6, p.dark);
  c.fillEllipse(18, 166, 5, 3, p.light);
  for (let i = 0; i < 3; i++) c.fillEllipse(40 + i * 12, 172 - i * 6, 3, 6, p.accent);

  // --- Rumpf ---
  c.fillEllipse(124, 180, 58, 30, p.body);
  underside(c, 124, 180, 58, 30, p.dark);
  glint(c, 124, 170, 50, 22, p.light);
  for (let i = 0; i < 4; i++) c.fillEllipse(110 + i * 6, 194 - i * 4, 24 - i * 3, 2, p.light);
  speckle(c, 124, 180, 48, 22, p.dark, 8);
  if (o.spikes) {
    for (let i = 0; i < 4; i++) c.fillEllipse(96 + i * 16, 155 - i * 3, 4, 8, p.accent);
  }

  // --- Beine ---
  c.fillRect(92, 200, 13, 24, p.dark);
  c.fillRect(142, 200, 13, 24, p.body);
  c.fillEllipse(98, 226, 12, 5, p.dark);
  c.fillEllipse(148, 226, 12, 5, p.body);
  claws(c, 92, 228, 3, p.light);
  claws(c, 142, 228, 3, p.light);

  // --- Drei Hälse ---
  const bases: [number, number][] = [
    [102, 162],
    [124, 158],
    [146, 162],
  ];
  const heads: [number, number][] = [
    [96, 96],
    [128, 74],
    [160, 96],
  ];
  for (let i = 0; i < heads.length; i++) {
    const [hx, hy] = heads[i];
    const [bx, by] = bases[i];
    for (let t = 0; t <= 1; t += 0.1) {
      const x = bx + (hx - bx) * t;
      const y = by + (hy - by) * t - Math.sin(t * Math.PI) * 6;
      c.fillEllipse(Math.round(x), Math.round(y), 10, 10, p.body);
    }
    // Hals-Schatten
    for (let t = 0.2; t < 1; t += 0.2) {
      const x = Math.round(bx + (hx - bx) * t);
      const y = Math.round(by + (hy - by) * t - Math.sin(t * Math.PI) * 6);
      c.fillEllipse(x + 3, y + 2, 3, 7, p.dark);
    }
  }

  // --- Drei Köpfe (mittlerer zuletzt, damit er vorn liegt) ---
  for (const i of [0, 2, 1]) {
    const [hx, hy] = heads[i];
    const dir = i === 0 ? -1 : 1;
    c.fillEllipse(hx, hy, 18, 11, p.body);
    c.fillEllipse(hx + dir * 15, hy + 4, 10, 6, p.body);
    underside(c, hx, hy, 18, 11, p.dark);
    glint(c, hx, hy - 4, 14, 7, p.light);
    eye(c, hx + dir * 3, hy - 2, p, 3);
    // Hörner
    c.fillEllipse(hx - dir * 9, hy - 10, 3, 8, p.light);
    c.fillEllipse(hx + dir, hy - 12, 3, 7, p.light);
    // Nüster
    c.fillEllipse(hx + dir * 22, hy + 3, 2, 2, p.outline);
    // Maul + Zähne
    const mx = dir > 0 ? hx + 6 : hx - 22;
    c.fillRect(mx, hy + 8, 16, 2, p.outline);
    teeth(c, dir > 0 ? hx + 8 : hx - 20, hy + 10, 3, p.light, 2);
    // gespaltene Zunge
    const tx = dir > 0 ? hx + 20 : hx - 26;
    c.fillRect(tx, hy + 12, 6, 1, p.accent);
    c.set(tx + (dir > 0 ? 6 : -1), hy + 10, p.accent);
    c.set(tx + (dir > 0 ? 6 : -1), hy + 14, p.accent);
  }
};

const drawWisp: ArchetypeBuilder = (c, p, o) => {
  // --- Halo mit Dither-Kranz ---
  c.fillEllipse(128, 112, 42, 40, p.dark);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const x = Math.round(128 + Math.cos(a) * 46);
    const y = Math.round(112 + Math.sin(a) * 44);
    if (i % 2 === 0) c.fillRect(x, y, 2, 2, p.accent);
  }

  // --- Leuchtkern ---
  c.fillEllipse(128, 112, 28, 27, p.light);
  c.fillEllipse(128, 110, 18, 17, p.accent);
  c.fillEllipse(125, 106, 8, 7, p.light);

  // --- Schweif ---
  const tail: [number, number, number][] = [
    [110, 142, 12],
    [101, 162, 10],
    [94, 182, 8],
    [90, 200, 6],
    [84, 214, 4],
  ];
  for (let i = 0; i < tail.length; i++) {
    const [x, y, r] = tail[i];
    const color = i < 2 ? p.accent : i < 4 ? p.body : p.dark;
    c.fillEllipse(x, y, r, r * 1.3, color);
    if (i < tail.length - 1) c.fillEllipse(x - r, y + r, 3, 3, p.accent);
  }
  // feiner Nebenschweif
  const tail2: [number, number, number][] = [
    [146, 140, 9],
    [158, 156, 7],
    [168, 174, 5],
    [174, 190, 3],
  ];
  for (const [x, y, r] of tail2) c.fillEllipse(x, y, r, r * 1.4, p.dark);

  // --- Funken ---
  c.fillEllipse(88, 88, 3, 3, p.accent);
  c.fillEllipse(168, 96, 2, 2, p.light);
  c.fillEllipse(176, 132, 3, 3, p.accent);
  c.fillEllipse(84, 132, 2, 2, p.light);

  if (o.glow) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.4;
      const x = Math.round(128 + Math.cos(a) * 58);
      const y = Math.round(112 + Math.sin(a) * 56);
      c.fillRect(x, y, 2, 2, i % 2 ? p.accent : p.light);
    }
  }
};

const drawZombie: ArchetypeBuilder = (c, p, o) => {
  // --- Beine (ungleichmäßig) ---
  c.fillRect(108, 182, 12, 34, p.dark);
  c.fillRect(136, 178, 12, 38, p.dark);
  c.fillEllipse(104, 218, 14, 6, p.outline);
  c.fillEllipse(146, 218, 14, 6, p.outline);

  // --- Geduckter Körper ---
  c.fillEllipse(126, 156, 30, 34, p.body);
  // zerrissene Kleidung
  c.fillEllipse(126, 168, 27, 20, p.dark);
  for (let i = 0; i < 4; i++) {
    c.fillRect(104 + i * 12, 178, 8, 10 + (i % 2) * 8, p.dark);
  }
  // freiliegende Rippen
  for (let i = 0; i < 3; i++) {
    c.fillEllipse(120, 146 + i * 7, 12 - i, 3, p.light);
  }
  // Hüfte
  c.fillEllipse(126, 182, 16, 8, p.body);

  // --- Arme (ausgestreckt) ---
  c.fillRect(92, 140, 24, 9, p.body);
  c.fillRect(146, 148, 28, 9, p.body);
  c.fillEllipse(88, 144, 8, 7, p.light);
  c.fillEllipse(178, 152, 8, 7, p.light);
  for (let i = 0; i < 3; i++) {
    c.fillRect(80, 140 + i * 4, 8, 2, p.light);
    c.fillRect(182, 148 + i * 4, 8, 2, p.light);
  }

  // --- Kopf (schief, fleischig) ---
  c.fillEllipse(130, 106, 20, 22, p.light);
  c.fillEllipse(130, 118, 12, 8, p.body);
  // Augen (asymmetrisch)
  c.fillEllipse(122, 102, 6, 5, p.outline);
  c.fillEllipse(122, 102, 3, 3, p.accent);
  c.fillEllipse(138, 104, 4, 6, p.outline);
  // Mund + hängender Kiefer
  c.fillRect(122, 114, 16, 3, p.outline);
  c.fillEllipse(130, 121, 8, 5, p.dark);
  teeth(c, 123, 114, 4, p.light, 2);
  // Wunde
  line(c, 116, 92, 126, 84, p.outline);
  // Haarsträhnen
  c.fillEllipse(116, 88, 6, 8, p.dark);
  c.fillEllipse(142, 90, 5, 7, p.dark);

  // --- Zusätzliche Fetzen ---
  if (o.tattered) {
    c.fillRect(90, 160, 6, 20, p.dark);
    c.fillRect(156, 164, 6, 16, p.dark);
    c.fillEllipse(93, 182, 3, 4, p.dark);
    c.fillEllipse(159, 182, 3, 4, p.dark);
  }
};

const drawTreant: ArchetypeBuilder = (c, p, o) => {
  // --- Wurzeln ---
  c.fillEllipse(90, 224, 28, 10, p.dark);
  c.fillEllipse(166, 224, 28, 10, p.dark);
  for (let i = 0; i < 3; i++) {
    c.fillEllipse(66 + i * 12, 230, 7, 5, p.dark);
    c.fillEllipse(150 + i * 12, 230, 7, 5, p.dark);
  }

  // --- Beine (Stämme) ---
  c.fillRect(94, 188, 22, 36, p.body);
  c.fillRect(140, 188, 22, 36, p.body);
  for (let i = 0; i < 3; i++) {
    c.fillRect(98 + i * 7, 188, 2, 36, p.dark);
    c.fillRect(144 + i * 7, 188, 2, 36, p.dark);
  }

  // --- Arme (Äste) ---
  c.fillRect(56, 130, 28, 13, p.body);
  c.fillRect(172, 130, 28, 13, p.body);
  c.fillEllipse(52, 124, 10, 9, p.dark);
  c.fillEllipse(204, 124, 10, 9, p.dark);
  for (let i = 0; i < 3; i++) {
    line(c, 48, 118 + i * 6, 30, 106 + i * 10, p.body);
    line(c, 208, 118 + i * 6, 226, 106 + i * 10, p.body);
    c.fillEllipse(30, 106 + i * 10, 2, 2, p.light);
    c.fillEllipse(226, 106 + i * 10, 2, 2, p.light);
  }

  // --- Rumpf (Stamm) ---
  c.fillEllipse(128, 158, 46, 46, p.body);
  if (o.big) c.fillEllipse(128, 152, 50, 50, p.body);
  underside(c, 128, 158, 46, 46, p.dark);
  glint(c, 124, 146, 38, 34, p.light);
  // Rindenrillen
  for (let i = 0; i < 5; i++) {
    c.fillRect(104 + i * 10, 122, 3, 68 - Math.abs(i - 2) * 10, p.dark);
  }
  // Astloch
  c.fillEllipse(98, 150, 8, 10, p.dark);
  c.fillEllipse(98, 150, 4, 6, p.body);

  // --- Kopf ---
  c.fillEllipse(128, 104, 30, 26, p.body);
  if (o.big) c.fillEllipse(128, 100, 34, 30, p.body);
  glint(c, 126, 96, 24, 18, p.light);
  // Augen
  c.fillEllipse(118, 102, 7, 6, p.outline);
  c.fillEllipse(138, 102, 7, 6, p.outline);
  c.fillEllipse(118, 102, 3, 3, p.accent);
  c.fillEllipse(138, 102, 3, 3, p.accent);
  c.set(117, 101, p.light);
  c.set(137, 101, p.light);
  // Brauen
  c.fillRect(112, 94, 14, 4, p.dark);
  c.fillRect(132, 94, 14, 4, p.dark);
  // Mundriss
  c.fillRect(116, 116, 24, 3, p.outline);
  c.fillRect(122, 119, 3, 4, p.outline);

  // --- Blätterkrone ---
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    c.fillEllipse(128 + Math.cos(a) * 30, 74 + Math.sin(a) * 14, 13, 9, p.accent);
  }
  c.fillEllipse(128, 68, 24, 14, p.accent);
  c.fillRect(112, 70, 10, 2, p.dark);
  c.fillRect(136, 72, 10, 2, p.dark);

  // --- Moos + kleiner Pilz ---
  c.fillEllipse(108, 182, 8, 4, p.accent);
  c.fillEllipse(150, 186, 6, 3, p.accent);
  c.fillEllipse(160, 168, 5, 3, p.light);
  c.fillRect(159, 168, 3, 4, p.light);
};

const drawWerewolf: ArchetypeBuilder = (c, p) => {
  // ---- Beine (digitigrad, gebeugt) ----
  c.fillEllipse(108, 186, 15, 22, p.body);
  c.fillRect(104, 198, 12, 28, p.dark);
  c.fillEllipse(100, 232, 14, 7, p.body);
  c.fillRect(88, 236, 12, 4, p.outline);
  c.fillRect(96, 236, 8, 4, p.outline);

  c.fillEllipse(148, 186, 15, 22, p.body);
  c.fillRect(140, 198, 12, 28, p.dark);
  c.fillEllipse(156, 232, 14, 7, p.body);
  c.fillRect(156, 236, 12, 4, p.outline);
  c.fillRect(152, 236, 8, 4, p.outline);

  // ---- Zerfetzte Hose ----
  c.fillRect(106, 168, 44, 16, p.accent);
  c.fillRect(110, 182, 8, 6, p.accent);
  c.fillRect(138, 182, 8, 6, p.accent);

  // ---- Rumpf ----
  c.fillEllipse(128, 142, 32, 30, p.body);
  c.fillEllipse(128, 128, 20, 16, p.light);

  // ---- Schultern & Arme mit Krallen ----
  c.fillEllipse(100, 118, 12, 10, p.body);
  c.fillEllipse(156, 118, 12, 10, p.body);

  c.fillEllipse(94, 140, 10, 22, p.body);
  c.fillEllipse(86, 164, 9, 18, p.body);
  c.fillEllipse(82, 182, 9, 8, p.dark);
  for (let i = 0; i < 3; i++) c.fillRect(72 + i * 6, 188, 3, 8, p.outline);

  c.fillEllipse(162, 140, 10, 22, p.body);
  c.fillEllipse(170, 164, 9, 18, p.body);
  c.fillEllipse(174, 182, 9, 8, p.dark);
  for (let i = 0; i < 3; i++) c.fillRect(166 + i * 6, 188, 3, 8, p.outline);

  // ---- Schwanz ----
  c.fillEllipse(86, 170, 10, 7, p.dark);
  c.fillEllipse(76, 162, 8, 5, p.dark);

  // ---- Nackenmähne ----
  for (let i = 0; i < 7; i++) {
    c.fillEllipse(98 + i * 10, 104 - (i % 2) * 8, 6, 12, p.dark);
  }

  // ---- Wolfs-Kopf ----
  c.fillEllipse(128, 86, 20, 17, p.body);
  c.fillEllipse(144, 94, 12, 8, p.light); // Schnauze
  c.fillEllipse(154, 91, 4, 3, p.outline); // Nase
  c.fillEllipse(142, 100, 8, 4, p.light); // Kiefer
  c.fillRect(140, 98, 3, 5, p.light); // Zähne
  c.fillRect(146, 98, 3, 5, p.light);
  c.fillEllipse(114, 62, 6, 12, p.body); // Ohren
  c.fillEllipse(128, 60, 6, 12, p.body);
  // Glühende Augen
  c.fillRect(120, 80, 5, 4, p.accent);
  c.fillRect(136, 80, 5, 4, p.accent);
};

const ARCHETYPES: Record<string, ArchetypeBuilder> = {
  beast: drawBeast,
  humanoid: drawHumanoid,
  undead: drawUndead,
  insect: drawInsect,
  dragon: drawDragon,
  flyer: drawFlyer,
  spirit: drawSpirit,
  blob: drawBlob,
  construct: drawConstruct,
  toad: drawToad,
  leech: drawLeech,
  scroll: drawScroll,
  serpent: drawSerpent,
  swarm: drawSwarm,
  lizard: drawLizard,
  hydra: drawHydra,
  wisp: drawWisp,
  zombie: drawZombie,
  treant: drawTreant,
  werewolf: drawWerewolf,
};

// ---------------------------------------------------------------------------
// Konfiguration je Monster (bis Zone 75)
// ---------------------------------------------------------------------------

interface ModelConfig {
  archetype: keyof typeof ARCHETYPES;
  palette: ModelPalette;
  options?: ModelOptions;
}

const MONSTER_CONFIGS: Record<string, ModelConfig> = {
  // ---- Wald (1–25) ----
  Werwolf: {
    archetype: "werewolf",
    palette: palette("#6b6259", "#a89f92", "#40382f", "#e8c84a"),
  },
  Wildschwein: {
    archetype: "beast",
    palette: palette("#5c4a34", "#8a7052", "#332818", "#e0d0a8"),
    options: { tusks: true },
  },
  Riesenspinne: {
    archetype: "insect",
    palette: palette("#3a2a4a", "#5a4268", "#241a30", "#c94a8a"),
  },
  Goblin: {
    archetype: "humanoid",
    palette: palette("#4a7a3a", "#7aa85e", "#2e4a22", "#e0b84a"),
    options: { horns: true },
  },
  "Füchsin": {
    archetype: "beast",
    palette: palette("#c05f22", "#e88a44", "#7a3410", "#f2e4d4"),
  },
  "Bär": {
    archetype: "beast",
    palette: palette("#5a3f26", "#7a5a38", "#3a2716", "#d9c9a8"),
    options: { big: true },
  },
  Waldschrat: {
    archetype: "humanoid",
    palette: palette("#4a5a32", "#6f7a4a", "#2a341c", "#8fbf4a"),
    options: { antlers: true, beard: true },
  },
  Waldkauz: {
    archetype: "flyer",
    palette: palette("#6a5638", "#8f7a52", "#443520", "#f0e0a0"),
    options: { beak: true, feathers: true },
  },
  "Riesenkäfer": {
    archetype: "insect",
    palette: palette("#1e4a42", "#2e6a5a", "#12302a", "#4ad9b0"),
    options: { legs: 6, pincers: true },
  },
  Hirschbock: {
    archetype: "beast",
    palette: palette("#8a6a44", "#b08a5a", "#5a4328", "#e8dcc0"),
    options: { antlers: true },
  },
  Pilzling: {
    archetype: "humanoid",
    palette: palette("#b03a3a", "#e8dcc4", "#6a1e1e", "#f0e8d0"),
    options: { cap: true },
  },
  Waldelfe: {
    archetype: "humanoid",
    palette: palette("#4a8a5a", "#e0b8c8", "#2a5234", "#f0d060"),
    options: { staff: true, elfEars: true },
  },
  Waldgeist: {
    archetype: "spirit",
    palette: palette("#3a5a3a", "#7aa87a", "#22381f", "#b8f0a0"),
    options: { glow: true },
  },
  Baumriese: {
    archetype: "treant",
    palette: palette("#4a3a24", "#6a5436", "#2a2012", "#7aa84a"),
    options: { big: true },
  },
  "Alpha-Wolf": {
    archetype: "beast",
    palette: palette("#7a7d84", "#b0b4bc", "#4a4c52", "#e0b84a"),
    options: { big: true, mane: true },
  },
  Dornenwolf: {
    archetype: "beast",
    palette: palette("#3a4a2a", "#5a6a3a", "#202a16", "#b06a4a"),
    options: { spikes: true },
  },
  "Waldkönigin": {
    archetype: "humanoid",
    palette: palette("#3a6a3a", "#c9d9a8", "#1e3a1e", "#f0d060"),
    options: { crown: true, cape: true },
  },
  Waldluchs: {
    archetype: "beast",
    palette: palette("#8a7a4a", "#c9b47a", "#54431e", "#e8d9a0"),
    options: { spots: true, fangs: true },
  },
  Efeugolem: {
    archetype: "treant",
    palette: palette("#3a5a2e", "#5a7a44", "#1e3016", "#8ac94a"),
  },
  Waldschwalbe: {
    archetype: "flyer",
    palette: palette("#2a3a5a", "#5a6a8a", "#141c2c", "#f0e4c8"),
    options: { feathers: true, beak: true },
  },
  Moosgolem: {
    archetype: "construct",
    palette: palette("#5a6a4a", "#7a8a62", "#2e3a24", "#9ad94a"),
  },
  Urwaldriesin: {
    archetype: "treant",
    palette: palette("#4a5a26", "#758a44", "#263012", "#d9c94a"),
    options: { big: true, crown: true },
  },

  // ---- Alte Ruinen (26–50) ----
  Skelett: {
    archetype: "undead",
    palette: palette("#d9d2c0", "#f0ead8", "#a8a190", "#8fd9e0"),
  },
  Zombie: {
    archetype: "zombie",
    palette: palette("#5a6a3a", "#8a9a52", "#3a4424", "#c9e06a"),
    options: { tattered: true },
  },
  Fledermaus: {
    archetype: "flyer",
    palette: palette("#3a2a44", "#5a4266", "#241a2c", "#d94a6a"),
    options: { fangs: true },
  },
  Fluchgeist: {
    archetype: "spirit",
    palette: palette("#2a4a4a", "#4a8a8a", "#162e2e", "#8ff0e0"),
    options: { glow: true },
  },
  Riesenratte: {
    archetype: "beast",
    palette: palette("#5a5048", "#8a7f74", "#3a322c", "#d9b0b0"),
    options: { rodent: true },
  },
  Kultist: {
    archetype: "humanoid",
    palette: palette("#3a1e1e", "#8a3a3a", "#241010", "#d9a04a"),
    options: { cape: true, staff: true },
  },
  "Verfluchte Rüstung": {
    archetype: "construct",
    palette: palette("#3a3d44", "#5a5e66", "#22242a", "#d94a4a"),
  },
  Gruftspinne: {
    archetype: "insect",
    palette: palette("#4a2a2a", "#6a3a3a", "#2a1616", "#d96a4a"),
  },
  Knochengolem: {
    archetype: "construct",
    palette: palette("#c9c2b0", "#e8e0cc", "#948c78", "#8fd9e0"),
    options: { big: true },
  },
  Gruftskorpion: {
    archetype: "insect",
    palette: palette("#5a4a2a", "#7a6a3a", "#3a2e16", "#d9b04a"),
    options: { pincers: true },
  },
  Fluchrolle: {
    archetype: "scroll",
    palette: palette("#b0a07a", "#d9ccaa", "#6a5e42", "#8a4a8a"),
    options: { tattered: true },
  },
  Grabsteinling: {
    archetype: "construct",
    palette: palette("#6a6a72", "#8a8a94", "#44444c", "#9ad9e0"),
  },
  "Lich-König": {
    archetype: "undead",
    palette: palette("#a8c0a8", "#d0e0d0", "#6a7a6a", "#4ad9a0"),
    options: { crown: true },
  },
  Gruftfürst: {
    archetype: "undead",
    palette: palette("#4a3a4a", "#6a5a6a", "#2a202a", "#d94a6a"),
    options: { crown: true, tattered: true },
  },
  "Steinwächter": {
    archetype: "construct",
    palette: palette("#6a6a60", "#8a8a7c", "#44443d", "#7ed957"),
    options: { big: true },
  },
  Vampirfürst: {
    archetype: "humanoid",
    palette: palette("#2a1a2a", "#c9b8c9", "#160e16", "#d92a3a"),
    options: { cape: true, fangs: true },
  },
  Gruftorakel: {
    archetype: "spirit",
    palette: palette("#3a2a4a", "#6a4a8a", "#241a30", "#d0a0f0"),
    options: { glow: true },
  },
  Gruftschlange: {
    archetype: "serpent",
    palette: palette("#4a4a3a", "#7a7a62", "#26261c", "#d9e04a"),
  },
  Skelettmagier: {
    archetype: "undead",
    palette: palette("#cfc8b4", "#ece4cf", "#9a927c", "#b45eff"),
    options: { staff: true },
  },
  Totenkäfer: {
    archetype: "insect",
    palette: palette("#2a2a2e", "#4a4a52", "#141416", "#e0e0e0"),
    options: { legs: 6 },
  },
  Fluchritter: {
    archetype: "construct",
    palette: palette("#2e2a33", "#4a4252", "#17141c", "#d94a6a"),
    options: { cape: true },
  },
  Knochendrache: {
    archetype: "hydra",
    palette: palette("#d9d2c0", "#f0ead8", "#a8a190", "#8fd9e0"),
    options: { big: true },
  },

  // ---- Nebelsumpf (51–75) ----
  Sumpfschrate: {
    archetype: "humanoid",
    palette: palette("#3a4a32", "#5a6a44", "#22301c", "#8a9a4a"),
    options: { beard: true, horns: true },
  },
  Riesenechse: {
    archetype: "lizard",
    palette: palette("#3a5a2a", "#5a7a3a", "#1e3416", "#a8c94a"),
    options: { spots: true },
  },
  Giftnatter: {
    archetype: "serpent",
    palette: palette("#2a4a2a", "#4a7a3a", "#142814", "#d9e04a"),
    options: { hood: true },
  },
  Sumpfspinne: {
    archetype: "insect",
    palette: palette("#2a2e24", "#3a4232", "#161a12", "#8a9a4a"),
  },
  Krokodil: {
    archetype: "lizard",
    palette: palette("#2e3a24", "#4a5a32", "#18200f", "#c9d96a"),
    options: { longSnout: true, spikes: true },
  },
  Sumpfhexe: {
    archetype: "humanoid",
    palette: palette("#3a2a4a", "#8a6aa8", "#241a30", "#d9a04a"),
    options: { hat: true, staff: true },
  },
  Irrlicht: {
    archetype: "wisp",
    palette: palette("#1e3a3a", "#4a8a8a", "#0e1e1e", "#8ff0e0"),
    options: { glow: true },
  },
  Moorleiche: {
    archetype: "undead",
    palette: palette("#4a3a2a", "#6a5a3a", "#2a2016", "#8a9a4a"),
    options: { tattered: true },
  },
  Giftschleim: {
    archetype: "blob",
    palette: palette("#3a5a2a", "#6a8a3a", "#22341a", "#c9e04a"),
  },
  "Sumpfkröte": {
    archetype: "toad",
    palette: palette("#3a5a32", "#5a7a44", "#22301c", "#d9d94a"),
    options: { spots: true },
  },
  "Mückenschwarm": {
    archetype: "swarm",
    palette: palette("#2a2a30", "#7a7a86", "#16161a", "#d94a4a"),
  },
  Blutegel: {
    archetype: "leech",
    palette: palette("#4a1a1a", "#7a2a2a", "#2a0e0e", "#e06a6a"),
  },
  Sumpfhydra: {
    archetype: "hydra",
    palette: palette("#2a4a2a", "#4a6a3a", "#142814", "#8fd94a"),
    options: { spikes: true },
  },
  Nebelwanderer: {
    archetype: "spirit",
    palette: palette("#3a3a42", "#5a5a66", "#222228", "#b8c0d0"),
  },
  Moorhexe: {
    archetype: "humanoid",
    palette: palette("#2a3a2a", "#6a8a5a", "#162414", "#c9d04a"),
    options: { hat: true },
  },
  Schlammkoloss: {
    archetype: "construct",
    palette: palette("#4a3a24", "#6a5436", "#2a2012", "#8a9a4a"),
    options: { big: true },
  },
  "Schilfkönigin": {
    archetype: "humanoid",
    palette: palette("#4a5a32", "#c9d9a8", "#2a341c", "#f0d060"),
    options: { crown: true },
  },
  Sumpfqualle: {
    archetype: "blob",
    palette: palette("#5a8a6a", "#8aba9a", "#2e4a38", "#c9e04a"),
    options: { glow: true },
  },
  Schlammwurm: {
    archetype: "leech",
    palette: palette("#4a3a24", "#6a5436", "#261c10", "#a88a4a"),
  },
  Nebelkrähe: {
    archetype: "flyer",
    palette: palette("#23232a", "#44444e", "#0f0f12", "#b8c0d0"),
    options: { beak: true, feathers: true },
  },
  Moorhexenmeister: {
    archetype: "humanoid",
    palette: palette("#2a3a26", "#4a5f42", "#141f12", "#d9a04a"),
    options: { hat: true, staff: true },
  },
  Abgrundwurm: {
    archetype: "serpent",
    palette: palette("#1e2a22", "#38523e", "#0c140e", "#8fd94a"),
    options: { hood: true, big: true },
  },
};

// ---------------------------------------------------------------------------
// Modelle bauen
// ---------------------------------------------------------------------------

function toPaletteMap(p: ModelPalette): Record<string, string> {
  return { B: p.body, L: p.light, D: p.dark, A: p.accent, O: p.outline };
}

export const MONSTER_MODELS: Record<string, PixelSprite> = Object.fromEntries(
  Object.entries(MONSTER_CONFIGS).map(([name, config]) => {
    const canvas = new SpriteCanvas(256, 256);
    ARCHETYPES[config.archetype](canvas, config.palette, config.options ?? {});
    canvas.outline(config.palette.outline);

    const paletteMap = toPaletteMap(config.palette);
    return [name, { palette: paletteMap, rows: canvas.toRows(paletteMap) }];
  }),
);
