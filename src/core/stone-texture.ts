import { createRandom } from "./seeded-random";

/**
 * Erzeugt eine große, nicht wiederholende Steinmauer als SVG-Data-URI.
 * Jeder Stein hat eigene Größe, Farbe, Highlight-Kante und gelegentlich Risse.
 */

const STONE_PALETTE = [
  "#2b2d33",
  "#2f3138",
  "#33353c",
  "#363841",
  "#2a2b30",
  "#31333a",
];

const MORTAR = "#17181d";

export function createStoneTexture(
  width = 1200,
  height = 800,
  seed = 1337,
): string {
  const random = createRandom(seed);
  const parts: string[] = [];
  const rowHeight = 48;

  for (let y = 0; y < height; y += rowHeight) {
    let x = -Math.floor(random() * 90);

    while (x < width) {
      const brickWidth = 90 + Math.floor(random() * 70);
      const brickHeight = rowHeight - 4;
      const fill = STONE_PALETTE[Math.floor(random() * STONE_PALETTE.length)];

      parts.push(
        `<rect x="${x + 2}" y="${y + 2}" width="${brickWidth - 4}" height="${brickHeight}" fill="${fill}"/>`,
      );
      // helle Oberkante
      parts.push(
        `<rect x="${x + 2}" y="${y + 2}" width="${brickWidth - 4}" height="3" fill="#ffffff10"/>`,
      );
      // dunkle Unterkante
      parts.push(
        `<rect x="${x + 2}" y="${y + brickHeight - 1}" width="${brickWidth - 4}" height="2" fill="#00000040"/>`,
      );

      // gelegentliche Risse (manchmal mit Abzweigung)
      if (random() < 0.25) {
        const crackX = x + 12 + Math.floor(random() * Math.max(10, brickWidth - 40));
        parts.push(
          `<path d="M${crackX} ${y + 8} l6 10 l-4 12" stroke="#101116" stroke-width="2" fill="none"/>`,
        );
        if (random() < 0.4) {
          parts.push(
            `<path d="M${crackX + 4} ${y + 16} l10 6 l-2 8" stroke="#101116" stroke-width="1.2" fill="none" opacity="0.8"/>`,
          );
        }
      }

      // Sprenkel für steinige Oberfläche
      for (let s = 0; s < 3; s++) {
        if (random() < 0.85) {
          const sx = x + 6 + random() * Math.max(8, brickWidth - 14);
          const sy = y + 6 + random() * Math.max(6, brickHeight - 10);
          const light = random() < 0.5;
          parts.push(
            `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(1 + random() * 1.4).toFixed(1)}" fill="${light ? "#ffffff" : "#000000"}" opacity="${light ? "0.06" : "0.14"}"/>`,
          );
        }
      }

      // gelegentliche abgeplatzte Ecke
      if (random() < 0.15) {
        const chipX = x + 4 + Math.floor(random() * Math.max(10, brickWidth - 20));
        parts.push(
          `<rect x="${chipX}" y="${y + 2}" width="4" height="4" fill="${MORTAR}"/>`,
        );
      }

      x += brickWidth;
    }
  }

  // Moosflecken vor allem am unteren Rand
  for (let i = 0; i < 28; i++) {
    const mx = random() * width;
    const my = height * 0.45 + random() * height * 0.55;
    const rx = 18 + random() * 56;
    const ry = 5 + random() * 11;
    const opacity = 0.05 + random() * 0.09;
    parts.push(
      `<ellipse cx="${mx.toFixed(0)}" cy="${my.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="#3f6b2f" opacity="${opacity.toFixed(2)}"/>`,
    );
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<rect width="${width}" height="${height}" fill="${MORTAR}"/>` +
    parts.join("") +
    `</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
