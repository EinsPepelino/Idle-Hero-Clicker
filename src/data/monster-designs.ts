import type { PixelSprite } from "../core/pixel-art";
import { SpriteCanvas } from "../core/sprite-canvas";

/**
 * Individuell gestaltete Monster – kein gemeinsamer Archetyp.
 * Jeder Eintrag wird eigens gezeichnet (Charge 1: Wald).
 * Weitere Chargen (Ruinen, Nebelsumpf) folgen.
 */

/** Kantenlänge der finalen Designs (×2 der Zeichenfläche). */
const OUTPUT_SIZE = 512;

/**
 * Zeichnung finalisieren: Außenlinie ziehen, auf 512×512 hochskalieren und
 * eine Textur-Ebene (Kanten-Schattierung + Sprenkel) darüberlegen.
 */
function toSprite(
  palette: Record<string, string>,
  canvas: SpriteCanvas,
  outline: string,
): PixelSprite {
  canvas.outline(outline);

  // ×2 hochskalieren
  const rows = canvas.toRows(palette);
  const big = new SpriteCanvas(OUTPUT_SIZE, OUTPUT_SIZE);

  rows.forEach((row, y) => {
    [...row].forEach((char, x) => {
      const color = palette[char];
      if (color) big.fillRect(x * 2, y * 2, 2, 2, color);
    });
  });

  // Textur-Pass: Unterkante abdunkeln, Oberkante aufhellen, Sprenkel setzen
  const body = palette.B;
  const dark = palette.D;
  const light = palette.L;
  const last = OUTPUT_SIZE - 1;

  for (let y = 0; y < OUTPUT_SIZE; y++) {
    for (let x = 0; x < OUTPUT_SIZE; x++) {
      if (big.get(x, y) !== body) continue;

      const below = y < last ? big.get(x, y + 1) : null;
      const above = y > 0 ? big.get(x, y - 1) : null;

      if (below === null || below === outline) {
        big.set(x, y, dark);
      } else if (above === null || above === outline) {
        big.set(x, y, light);
      } else if ((x * 31 + y * 17) % 23 === 0) {
        big.set(x, y, light);
      } else if ((x * 13 + y * 29) % 19 === 0) {
        big.set(x, y, dark);
      }
    }
  }

  return { palette, rows: big.toRows(palette) };
}

// ---------------------------------------------------------------------------
// Hirschbock – schlanker Hirsch mit langem Hals und Geweih
// ---------------------------------------------------------------------------

const HIRSCH_PALETTE = {
  B: "#8a6a44",
  L: "#c9a878",
  D: "#5a4328",
  A: "#e8dcc0",
  O: "#241a10",
  K: "#17130d",
};

function buildHirschbock(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = HIRSCH_PALETTE;

  // Körper
  c.fillEllipse(110, 150, 55, 26, p.B);
  c.fillEllipse(105, 164, 45, 7, p.L);
  // Hals (lang, geschwungen vom Körper zum Kopf)
  c.fillEllipse(170, 144, 17, 20, p.B);
  c.fillEllipse(162, 128, 15, 18, p.B);
  c.fillEllipse(154, 112, 13, 16, p.B);
  // Kopf
  c.fillEllipse(148, 96, 20, 14, p.B);
  c.fillEllipse(163, 101, 10, 7, p.L);
  c.fillEllipse(171, 99, 4, 3, p.K);
  c.fillRect(151, 91, 4, 4, p.K);
  // Ohr
  c.fillEllipse(139, 79, 6, 10, p.B);
  // Geweih
  c.fillRect(145, 55, 3, 24, p.A);
  c.fillRect(139, 47, 3, 16, p.A);
  c.fillRect(149, 41, 3, 18, p.A);
  c.fillRect(133, 41, 3, 12, p.A);
  c.fillRect(155, 35, 3, 12, p.A);
  // Beine
  c.fillRect(78, 170, 7, 55, p.D);
  c.fillRect(94, 174, 6, 51, p.B);
  c.fillRect(136, 174, 6, 51, p.B);
  c.fillRect(150, 170, 7, 55, p.D);
  // Hufe
  c.fillRect(76, 222, 11, 5, p.K);
  c.fillRect(92, 222, 10, 5, p.K);
  c.fillRect(134, 222, 10, 5, p.K);
  c.fillRect(148, 222, 11, 5, p.K);
  // Schwanz
  c.fillEllipse(58, 140, 8, 6, p.L);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Wildschwein – gedrungen, Borstenrücken, Hauer
// ---------------------------------------------------------------------------

const BOAR_PALETTE = {
  B: "#4a3a2a",
  L: "#8a7052",
  D: "#2e2418",
  A: "#e0d0a8",
  O: "#17120c",
  K: "#100c08",
};

function buildWildschwein(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = BOAR_PALETTE;

  // Gedrungener Körper
  c.fillEllipse(110, 158, 58, 30, p.B);
  c.fillEllipse(108, 172, 46, 8, p.L);
  // Borstenrücken
  for (let i = 0; i < 8; i++) {
    c.fillRect(64 + i * 12, 124 - (i % 2) * 4, 4, 10, p.D);
  }
  // Kopf
  c.fillEllipse(180, 148, 30, 24, p.B);
  // Rüssel
  c.fillEllipse(206, 158, 12, 8, p.L);
  c.fillEllipse(212, 156, 2, 2, p.K);
  c.fillEllipse(212, 162, 2, 2, p.K);
  // Hauer
  c.fillRect(196, 164, 4, 12, p.A);
  c.fillRect(208, 162, 4, 10, p.A);
  // Auge + Ohr
  c.fillRect(186, 140, 5, 4, p.K);
  c.fillEllipse(172, 128, 6, 8, p.B);
  // Beine
  c.fillRect(82, 184, 10, 28, p.D);
  c.fillRect(102, 186, 9, 26, p.B);
  c.fillRect(134, 186, 9, 26, p.B);
  c.fillRect(152, 184, 10, 28, p.D);
  // Hufe
  c.fillRect(80, 208, 14, 5, p.K);
  c.fillRect(100, 208, 13, 5, p.K);
  c.fillRect(132, 208, 13, 5, p.K);
  c.fillRect(150, 208, 14, 5, p.K);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Bär – massig, runder Rücken, große Pranken
// ---------------------------------------------------------------------------

const BEAR_PALETTE = {
  B: "#5a3f26",
  L: "#8a6a44",
  D: "#3a2716",
  A: "#d9c9a8",
  O: "#140e08",
  K: "#0e0a06",
};

function buildBaer(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = BEAR_PALETTE;

  // Körper (mit Buckel)
  c.fillEllipse(112, 150, 64, 38, p.B);
  c.fillEllipse(120, 126, 40, 16, p.B);
  c.fillEllipse(110, 172, 48, 10, p.L);
  // Kopf
  c.fillEllipse(188, 122, 28, 24, p.B);
  // Ohren
  c.fillEllipse(174, 100, 8, 8, p.B);
  c.fillEllipse(194, 98, 8, 8, p.B);
  c.fillEllipse(174, 100, 4, 4, p.D);
  c.fillEllipse(194, 98, 4, 4, p.D);
  // Schnauze
  c.fillEllipse(206, 130, 12, 8, p.L);
  c.fillEllipse(212, 127, 4, 3, p.K);
  // Augen
  c.fillRect(180, 114, 4, 4, p.K);
  c.fillRect(194, 112, 4, 4, p.K);
  // Beine
  c.fillRect(80, 176, 16, 36, p.D);
  c.fillRect(104, 178, 14, 34, p.B);
  c.fillRect(132, 178, 14, 34, p.B);
  c.fillRect(154, 176, 16, 36, p.D);
  // Pranken mit Krallen
  c.fillEllipse(88, 214, 12, 6, p.D);
  c.fillEllipse(111, 214, 10, 6, p.B);
  c.fillEllipse(139, 214, 10, 6, p.B);
  c.fillEllipse(162, 214, 12, 6, p.D);
  for (let i = 0; i < 3; i++) {
    c.fillRect(82 + i * 6, 218, 3, 4, p.A);
    c.fillRect(156 + i * 6, 218, 3, 4, p.A);
  }

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Füchsin – schlank, buschiger Schwanz mit weißer Spitze
// ---------------------------------------------------------------------------

const FOX_PALETTE = {
  B: "#b45a24",
  L: "#e8c9a8",
  D: "#7a3a14",
  A: "#f0e8dc",
  O: "#1e120a",
  K: "#140d07",
};

function buildFuechsin(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = FOX_PALETTE;

  // Körper
  c.fillEllipse(110, 158, 48, 22, p.B);
  c.fillEllipse(100, 168, 38, 6, p.L);
  // Schwanz (buschig, Kette, weiße Spitze)
  const tail: [number, number, number][] = [
    [58, 142, 12], [48, 130, 11], [40, 118, 10], [34, 106, 8],
  ];
  for (const [x, y, r] of tail) c.fillEllipse(x, y, r, r * 0.8, p.B);
  c.fillEllipse(34, 106, 6, 5, p.A);
  // Kopf
  c.fillEllipse(172, 128, 22, 18, p.B);
  c.fillEllipse(160, 140, 12, 8, p.L);
  // spitze Schnauze
  c.fillEllipse(194, 136, 14, 6, p.L);
  c.fillEllipse(202, 134, 4, 3, p.K);
  // Ohren (groß, spitz)
  c.fillEllipse(160, 100, 6, 14, p.B);
  c.fillEllipse(174, 98, 6, 15, p.B);
  c.fillEllipse(160, 102, 3, 8, p.D);
  c.fillEllipse(174, 100, 3, 8, p.D);
  // Auge
  c.fillRect(180, 122, 4, 4, p.K);
  // Beine mit dunklen Socken
  c.fillRect(86, 174, 7, 34, p.D);
  c.fillRect(102, 176, 6, 32, p.D);
  c.fillRect(132, 176, 6, 32, p.D);
  c.fillRect(146, 174, 7, 34, p.D);
  c.fillRect(84, 204, 11, 4, p.K);
  c.fillRect(144, 204, 11, 4, p.K);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Goblin – kleiner, verschlagener Humanoid mit Dolch
// ---------------------------------------------------------------------------

const GOBLIN_PALETTE = {
  B: "#4a7a3a",
  L: "#6f9c56",
  D: "#2e4a22",
  A: "#c9a24a",
  O: "#10180a",
  K: "#0a1006",
};

function buildGoblin(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = GOBLIN_PALETTE;

  // Beine
  c.fillRect(112, 176, 10, 34, p.D);
  c.fillRect(134, 176, 10, 34, p.D);
  c.fillRect(108, 206, 16, 5, p.K);
  c.fillRect(132, 206, 16, 5, p.K);
  // Körper
  c.fillEllipse(128, 148, 22, 26, p.B);
  c.fillRect(106, 146, 44, 26, p.B);
  // Gürtel
  c.fillRect(106, 164, 44, 5, p.A);
  // Arme
  c.fillRect(96, 140, 8, 26, p.B);
  c.fillRect(152, 140, 8, 26, p.B);
  // Dolch
  c.fillRect(160, 128, 4, 22, p.A);
  c.fillRect(156, 150, 12, 3, p.D);
  // Kopf (groß)
  c.fillEllipse(128, 94, 24, 20, p.B);
  // Spitze Ohren
  c.fillEllipse(100, 86, 12, 4, p.B);
  c.fillEllipse(156, 86, 12, 4, p.B);
  // Nase
  c.fillEllipse(128, 100, 4, 6, p.L);
  // Augen
  c.fillRect(118, 88, 5, 4, p.A);
  c.fillRect(134, 88, 5, 4, p.A);
  // Grinsen
  c.fillRect(120, 106, 16, 2, p.K);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Riesenspinne – acht Beine, runder Hinterleib, Zeichnung
// ---------------------------------------------------------------------------

const SPIDER_PALETTE = {
  B: "#3a2a4a",
  L: "#5a4268",
  D: "#241a30",
  A: "#c94a8a",
  O: "#120a18",
  K: "#0a0610",
};

function buildRiesenspinne(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = SPIDER_PALETTE;

  // Beine (vier pro Seite, geknickt)
  for (let i = 0; i < 4; i++) {
    const y = 112 + i * 16;
    c.fillRect(78 - i * 5, y, 34, 4, p.D);
    c.fillRect(78 - i * 5, y, 4, 14 + i * 3, p.D);
    c.fillRect(144 + i * 5, y, 34, 4, p.D);
    c.fillRect(174 + i * 5, y, 4, 14 + i * 3, p.D);
  }
  // Hinterleib
  c.fillEllipse(128, 162, 38, 30, p.B);
  // Muster
  c.fillEllipse(128, 156, 14, 8, p.A);
  c.fillEllipse(128, 174, 8, 4, p.L);
  // Kopfbrust
  c.fillEllipse(128, 116, 20, 16, p.D);
  // Augen (rot)
  c.fillRect(120, 110, 4, 4, p.A);
  c.fillRect(132, 110, 4, 4, p.A);
  c.fillRect(126, 116, 4, 3, p.A);
  // Beißwerkzeuge
  c.fillRect(122, 128, 3, 8, p.L);
  c.fillRect(131, 128, 3, 8, p.L);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Waldschrat – krummer Baum-Mensch mit Moosbart
// ---------------------------------------------------------------------------

const SCHRAT_PALETTE = {
  B: "#4a5a32",
  L: "#6f7a4a",
  D: "#2a341c",
  A: "#8fbf4a",
  O: "#12180a",
};

function buildWaldschrat(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = SCHRAT_PALETTE;

  // Krumme Beine (Baumstümpfe)
  c.fillRect(104, 180, 16, 42, p.D);
  c.fillRect(136, 180, 16, 42, p.D);
  c.fillRect(98, 218, 28, 8, p.B);
  c.fillRect(130, 218, 28, 8, p.B);

  // Gedrungener Rumpf
  c.fillEllipse(128, 150, 36, 32, p.B);
  c.fillEllipse(128, 158, 24, 20, p.L);

  // Ast-Arme
  c.fillRect(86, 120, 10, 44, p.B);
  c.fillRect(160, 120, 10, 44, p.B);
  c.fillRect(76, 108, 20, 6, p.B);
  c.fillRect(160, 104, 22, 6, p.B);
  c.fillRect(72, 100, 4, 14, p.D);
  c.fillRect(82, 96, 4, 16, p.D);
  c.fillRect(178, 96, 4, 16, p.D);
  c.fillRect(186, 100, 4, 12, p.D);

  // Kopf + Moosbart
  c.fillEllipse(128, 96, 24, 22, p.B);
  c.fillEllipse(128, 116, 18, 10, p.A);
  c.fillEllipse(120, 124, 8, 6, p.A);
  // Augen
  c.fillRect(118, 90, 5, 5, p.A);
  c.fillRect(134, 90, 5, 5, p.A);
  // Blätter auf den Schultern
  c.fillEllipse(100, 118, 8, 4, p.A);
  c.fillEllipse(158, 114, 8, 4, p.A);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Waldkauz – runde Eule mit Gesichtsschleier
// ---------------------------------------------------------------------------

const OWL_PALETTE = {
  B: "#6a5638",
  L: "#c9b893",
  D: "#443520",
  A: "#f0e0a0",
  S: "#d9a04a",
  O: "#18120a",
  K: "#0e0a05",
};

function buildWaldkauz(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = OWL_PALETTE;

  // Körper (Ei)
  c.fillEllipse(128, 158, 40, 48, p.B);
  c.fillEllipse(128, 170, 26, 34, p.L);
  for (let i = 0; i < 4; i++) c.fillEllipse(128, 150 + i * 12, 20 - i * 3, 4, p.D);

  // Kopf mit Ohrenbüscheln
  c.fillEllipse(128, 106, 38, 32, p.B);
  c.fillEllipse(108, 76, 6, 12, p.B);
  c.fillEllipse(148, 76, 6, 12, p.B);

  // Gesichtsschleier + Augen
  c.fillEllipse(112, 104, 16, 16, p.L);
  c.fillEllipse(144, 104, 16, 16, p.L);
  c.fillEllipse(112, 104, 8, 8, p.A);
  c.fillEllipse(144, 104, 8, 8, p.A);
  c.fillEllipse(112, 104, 4, 4, p.K);
  c.fillEllipse(144, 104, 4, 4, p.K);
  // Schnabel
  c.fillEllipse(128, 116, 4, 7, p.S);

  // Flügel
  c.fillEllipse(92, 150, 14, 34, p.D);
  c.fillEllipse(164, 150, 14, 34, p.D);
  // Schwanz + Krallen
  c.fillRect(112, 200, 32, 14, p.D);
  c.fillRect(112, 212, 8, 5, p.A);
  c.fillRect(136, 212, 8, 5, p.A);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Riesenkäfer – gepanzerter Käfer mit Horn
// ---------------------------------------------------------------------------

const BEETLE_PALETTE = {
  B: "#1e4a42",
  L: "#2e6a5a",
  D: "#12302a",
  A: "#4ad9b0",
  O: "#08120f",
  K: "#050b09",
};

function buildRiesenkaefer(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = BEETLE_PALETTE;

  // Sechs Beine
  for (let i = 0; i < 3; i++) {
    const y = 128 + i * 20;
    c.fillRect(66 - i * 4, y, 32, 4, p.D);
    c.fillRect(66 - i * 4, y, 4, 16, p.D);
    c.fillRect(158 + i * 4, y, 32, 4, p.D);
    c.fillRect(186 + i * 4, y, 4, 16, p.D);
  }

  // Panzer mit Naht
  c.fillEllipse(128, 152, 44, 36, p.B);
  c.fillEllipse(128, 152, 30, 26, p.L);
  c.fillRect(126, 118, 4, 66, p.D);
  c.fillEllipse(112, 144, 8, 6, p.A);
  c.fillEllipse(146, 144, 8, 6, p.A);

  // Kopf, Horn, Fühler
  c.fillEllipse(128, 108, 16, 12, p.D);
  c.fillRect(126, 84, 4, 22, p.D);
  c.fillEllipse(128, 80, 6, 4, p.D);
  c.fillRect(116, 92, 3, 12, p.D);
  c.fillRect(137, 92, 3, 12, p.D);
  c.fillRect(120, 106, 4, 3, p.A);
  c.fillRect(132, 106, 4, 3, p.A);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Pilzling – großer Pilzhut, kleiner Körper
// ---------------------------------------------------------------------------

const MUSHROOM_PALETTE = {
  B: "#b03a3a",
  L: "#d9d0b8",
  D: "#6a1e1e",
  A: "#f0e8d0",
  O: "#1a0f0a",
  K: "#100a06",
};

function buildPilzling(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = MUSHROOM_PALETTE;

  // Stiel-Körper mit Ärmchen und Füßen
  c.fillEllipse(128, 160, 18, 26, p.L);
  c.fillEllipse(114, 190, 10, 6, p.L);
  c.fillEllipse(142, 190, 10, 6, p.L);
  c.fillRect(106, 148, 6, 18, p.L);
  c.fillRect(144, 148, 6, 18, p.L);
  // Augen + Mund
  c.fillRect(120, 152, 5, 5, p.K);
  c.fillRect(131, 152, 5, 5, p.K);
  c.fillRect(124, 162, 8, 2, p.K);

  // Pilzhut mit Lamellen und Punkten
  c.fillEllipse(128, 108, 46, 24, p.B);
  c.fillEllipse(128, 118, 40, 8, p.A);
  c.fillEllipse(104, 100, 6, 4, p.A);
  c.fillEllipse(130, 92, 7, 5, p.A);
  c.fillEllipse(152, 102, 5, 4, p.A);
  c.fillEllipse(118, 108, 4, 3, p.A);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Waldelfe – zierliche Elfe mit langem Haar
// ---------------------------------------------------------------------------

const ELF_PALETTE = {
  B: "#4a8a5a",
  L: "#f0d8c8",
  H: "#c9a24a",
  D: "#2a5234",
  A: "#f0d060",
  O: "#0f1a10",
  K: "#0a120a",
};

function buildWaldelfe(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = ELF_PALETTE;

  // Langes Haar
  c.fillEllipse(128, 100, 22, 26, p.H);
  c.fillEllipse(110, 130, 8, 30, p.H);
  c.fillEllipse(146, 130, 8, 30, p.H);

  // Kopf + Spitzohren
  c.fillEllipse(128, 100, 14, 16, p.L);
  c.fillEllipse(110, 96, 8, 3, p.L);
  c.fillEllipse(146, 96, 8, 3, p.L);
  c.fillRect(122, 98, 4, 3, p.K);
  c.fillRect(131, 98, 4, 3, p.K);
  // Blume im Haar
  c.fillEllipse(146, 82, 5, 5, p.A);

  // Kleid
  c.fillEllipse(128, 156, 24, 30, p.B);
  c.fillRect(104, 170, 48, 24, p.D);
  c.fillEllipse(128, 190, 32, 10, p.B);

  // Arme + Beine
  c.fillRect(96, 140, 6, 22, p.L);
  c.fillRect(154, 140, 6, 22, p.L);
  c.fillRect(120, 196, 5, 14, p.L);
  c.fillRect(131, 196, 5, 14, p.L);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Waldgeist – schwebender Geist mit Blätter-Schweif
// ---------------------------------------------------------------------------

const GHOST_PALETTE = {
  B: "#3a5a3a",
  L: "#7aa87a",
  D: "#22381f",
  A: "#b8f0a0",
  O: "#101a0f",
};

function buildWaldgeist(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = GHOST_PALETTE;

  // Schwebender Körper
  c.fillEllipse(128, 110, 34, 34, p.B);
  c.fillEllipse(128, 148, 28, 26, p.B);
  c.fillEllipse(112, 176, 12, 18, p.B);
  c.fillEllipse(144, 172, 11, 20, p.B);
  c.fillEllipse(128, 198, 8, 14, p.D);

  // Helle Aura
  c.fillEllipse(128, 100, 22, 20, p.L);
  // Augen + Mund
  c.fillRect(114, 96, 7, 7, p.A);
  c.fillRect(136, 96, 7, 7, p.A);
  c.fillRect(122, 116, 12, 4, p.O);

  // Blätter-Schweif
  c.fillEllipse(104, 190, 6, 4, p.D);
  c.fillEllipse(152, 188, 6, 4, p.D);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Baumriese – wandelnder Treant mit Laubkrone
// ---------------------------------------------------------------------------

const TREANT_PALETTE = {
  B: "#4a3a24",
  L: "#6a5436",
  D: "#2a2012",
  A: "#7aa84a",
  O: "#120c06",
  K: "#0c0804",
};

function buildBaumriese(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = TREANT_PALETTE;

  // Wurzeln
  c.fillEllipse(96, 226, 20, 8, p.D);
  c.fillEllipse(160, 226, 20, 8, p.D);

  // Stamm mit Rindenrillen
  c.fillEllipse(128, 160, 38, 56, p.B);
  for (let i = 0; i < 4; i++) c.fillRect(112 + i * 8, 120, 3, 70, p.D);

  // Ast-Arme
  c.fillRect(70, 120, 26, 12, p.B);
  c.fillRect(160, 120, 26, 12, p.B);
  c.fillRect(60, 100, 8, 30, p.B);
  c.fillRect(188, 100, 8, 30, p.B);
  c.fillRect(52, 92, 4, 16, p.D);
  c.fillRect(62, 88, 4, 18, p.D);
  c.fillRect(190, 88, 4, 18, p.D);
  c.fillRect(200, 92, 4, 16, p.D);

  // Gesicht
  c.fillRect(116, 140, 6, 8, p.A);
  c.fillRect(134, 140, 6, 8, p.A);
  c.fillRect(122, 166, 12, 4, p.K);

  // Laubkrone
  c.fillEllipse(128, 70, 48, 26, p.A);
  c.fillEllipse(100, 82, 24, 16, p.A);
  c.fillEllipse(158, 82, 24, 16, p.A);
  c.fillEllipse(128, 56, 28, 16, p.A);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Alpha-Wolf – großer Wolf mit Narben
// ---------------------------------------------------------------------------

const ALPHA_PALETTE = {
  B: "#7a7d84",
  L: "#a0a4ac",
  D: "#4a4c52",
  A: "#e0b84a",
  W: "#e4e7ec",
  O: "#1a1a1e",
  K: "#101014",
};

function buildAlphaWolf(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = ALPHA_PALETTE;

  // Körper
  c.fillEllipse(110, 156, 60, 30, p.B);
  c.fillEllipse(82, 158, 32, 34, p.B);
  c.fillEllipse(112, 176, 42, 8, p.W);
  c.fillEllipse(104, 134, 52, 10, p.D);
  c.fillEllipse(158, 158, 20, 30, p.L);

  // Kopf
  c.fillEllipse(190, 112, 26, 22, p.B);
  c.fillEllipse(214, 122, 16, 9, p.L);
  c.fillEllipse(228, 118, 5, 3, p.K);
  // Ohren
  c.fillEllipse(178, 84, 7, 13, p.B);
  c.fillEllipse(192, 86, 7, 12, p.B);
  // Auge + Narbe
  c.fillRect(198, 104, 5, 5, p.A);
  c.fillRect(190, 96, 3, 14, p.K);
  c.fillRect(186, 108, 8, 2, p.K);

  // Beine + Pfoten
  c.fillRect(70, 180, 13, 40, p.D);
  c.fillRect(96, 182, 11, 38, p.B);
  c.fillRect(144, 182, 11, 38, p.B);
  c.fillRect(164, 180, 13, 40, p.D);
  c.fillRect(66, 216, 18, 5, p.K);
  c.fillRect(94, 216, 15, 5, p.K);
  c.fillRect(142, 216, 15, 5, p.K);
  c.fillRect(162, 216, 18, 5, p.K);

  // Schwanz
  c.fillEllipse(46, 132, 15, 9, p.D);
  c.fillEllipse(33, 122, 11, 7, p.D);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Dornenwolf – Wolf mit Dornenrücken
// ---------------------------------------------------------------------------

const THORN_PALETTE = {
  B: "#3a4a2a",
  L: "#5a6a3a",
  D: "#202a16",
  A: "#b06a4a",
  O: "#0e140a",
  K: "#080c06",
};

function buildDornenwolf(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = THORN_PALETTE;

  // Körper
  c.fillEllipse(110, 156, 58, 28, p.B);
  c.fillEllipse(82, 158, 30, 32, p.B);
  c.fillEllipse(158, 158, 18, 28, p.L);
  c.fillEllipse(110, 174, 40, 7, p.D);

  // Dornen auf dem Rücken
  for (let i = 0; i < 7; i++) {
    const x = 66 + i * 14;
    c.fillRect(x, 132 - (i % 2) * 6, 4, 12, p.D);
  }

  // Kopf
  c.fillEllipse(190, 112, 24, 20, p.B);
  c.fillEllipse(212, 120, 14, 8, p.L);
  c.fillEllipse(224, 117, 5, 3, p.K);
  c.fillEllipse(178, 86, 6, 12, p.B);
  c.fillEllipse(192, 88, 6, 11, p.B);
  c.fillRect(196, 106, 5, 4, p.A);

  // Beine + Pfoten
  c.fillRect(70, 178, 12, 40, p.D);
  c.fillRect(96, 180, 10, 38, p.B);
  c.fillRect(144, 180, 10, 38, p.B);
  c.fillRect(162, 178, 12, 40, p.D);
  c.fillRect(66, 214, 16, 5, p.K);
  c.fillRect(94, 214, 14, 5, p.K);
  c.fillRect(142, 214, 14, 5, p.K);
  c.fillRect(160, 214, 16, 5, p.K);

  // Schwanz
  c.fillEllipse(48, 134, 14, 8, p.D);
  c.fillEllipse(36, 126, 9, 6, p.D);

  return toSprite(p, c, p.O);
}

// ---------------------------------------------------------------------------
// Waldkönigin – königliche Elfe mit Krone und Zepter
// ---------------------------------------------------------------------------

const QUEEN_PALETTE = {
  B: "#3a6a3a",
  L: "#f0d8c8",
  H: "#c9a24a",
  D: "#1e3a1e",
  A: "#f0d060",
  O: "#0f1a0f",
  K: "#0a120a",
};

function buildWaldkoenigin(): PixelSprite {
  const c = new SpriteCanvas(256, 256);
  const p = QUEEN_PALETTE;

  // Langes Haar
  c.fillEllipse(128, 110, 26, 34, p.H);
  c.fillEllipse(106, 150, 10, 34, p.H);
  c.fillEllipse(150, 150, 10, 34, p.H);

  // Kopf + Augen
  c.fillEllipse(128, 100, 15, 17, p.L);
  c.fillRect(121, 98, 4, 3, p.K);
  c.fillRect(131, 98, 4, 3, p.K);

  // Krone
  c.fillRect(112, 76, 32, 6, p.A);
  c.fillRect(112, 68, 5, 8, p.A);
  c.fillRect(125, 62, 6, 14, p.A);
  c.fillRect(139, 68, 5, 8, p.A);

  // Kleid mit Kragen
  c.fillEllipse(128, 160, 26, 34, p.B);
  c.fillRect(100, 172, 56, 26, p.D);
  c.fillEllipse(128, 196, 36, 10, p.B);
  c.fillEllipse(128, 136, 18, 6, p.A);

  // Arme + Zepter
  c.fillRect(96, 144, 6, 24, p.L);
  c.fillRect(154, 144, 6, 24, p.L);
  c.fillRect(160, 110, 4, 60, p.A);
  c.fillEllipse(162, 106, 6, 6, p.A);

  // Beine
  c.fillRect(120, 200, 5, 12, p.L);
  c.fillRect(131, 200, 5, 12, p.L);

  return toSprite(p, c, p.O);
}

export const MONSTER_DESIGNS: Record<string, PixelSprite> = {
  Hirschbock: buildHirschbock(),
  Wildschwein: buildWildschwein(),
  "Bär": buildBaer(),
  "Füchsin": buildFuechsin(),
  Goblin: buildGoblin(),
  Riesenspinne: buildRiesenspinne(),
  Waldschrat: buildWaldschrat(),
  Waldkauz: buildWaldkauz(),
  "Riesenkäfer": buildRiesenkaefer(),
  Pilzling: buildPilzling(),
  Waldelfe: buildWaldelfe(),
  Waldgeist: buildWaldgeist(),
  Baumriese: buildBaumriese(),
  "Alpha-Wolf": buildAlphaWolf(),
  Dornenwolf: buildDornenwolf(),
  "Waldkönigin": buildWaldkoenigin(),
};
