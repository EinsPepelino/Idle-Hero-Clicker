import { createRandom } from "./seeded-random";

/**
 * Erzeugt eine große, nicht wiederholende Holz-Textur als SVG-Data-URI.
 * Jedes Brett hat eigenen Ton, Maserung, Astlöcher und gelegentlich Risse.
 */

const WOOD_TONES = [
  "#4a3018",
  "#523619",
  "#452c14",
  "#5a3c1e",
  "#3f2812",
  "#503318",
];

const SEAM_COLOR = "#1c1208";

export function createWoodTexture(
  width = 1200,
  height = 640,
  seed = 4242,
): string {
  const random = createRandom(seed);
  const parts: string[] = [];
  const plankHeight = 56;

  for (let y = 0; y < height; y += plankHeight) {
    const tone = WOOD_TONES[Math.floor(random() * WOOD_TONES.length)];

    parts.push(
      `<rect x="0" y="${y}" width="${width}" height="${plankHeight}" fill="${tone}"/>`,
    );

    // Maserung: mehrere wellige Linien in unterschiedlicher Stärke
    const grainCount = 4 + Math.floor(random() * 4);
    for (let i = 0; i < grainCount; i++) {
      const gy = y + 6 + random() * (plankHeight - 12);
      const alpha = 0.15 + random() * 0.25;
      const wave = 2 + random() * 4;
      parts.push(
        `<path d="M0 ${gy.toFixed(1)} q ${(width / 4).toFixed(0)} ${wave.toFixed(1)} ${(width / 2).toFixed(0)} 0 t ${(width / 2).toFixed(0)} 0" stroke="#1c1208" stroke-opacity="${alpha.toFixed(2)}" stroke-width="1" fill="none"/>`,
      );

      // gelegentliche helle Maserung für mehr Tiefe
      if (random() < 0.3) {
        parts.push(
          `<path d="M0 ${(gy + 3).toFixed(1)} q ${(width / 4).toFixed(0)} ${(-wave).toFixed(1)} ${(width / 2).toFixed(0)} 0 t ${(width / 2).toFixed(0)} 0" stroke="#d8a866" stroke-opacity="0.10" stroke-width="1.5" fill="none"/>`,
        );
      }
    }

    // Astloch
    if (random() < 0.6) {
      const kx = random() * width;
      const ky = y + 12 + random() * (plankHeight - 24);
      parts.push(
        `<ellipse cx="${kx.toFixed(0)}" cy="${ky.toFixed(0)}" rx="6" ry="3.5" fill="#2a1a0c"/>`,
      );
      parts.push(
        `<ellipse cx="${kx.toFixed(0)}" cy="${ky.toFixed(0)}" rx="3" ry="1.6" fill="#1a0f06"/>`,
      );
      parts.push(
        `<ellipse cx="${kx.toFixed(0)}" cy="${ky.toFixed(0)}" rx="11" ry="6" fill="none" stroke="#2a1a0c" stroke-opacity="0.45" stroke-width="1.5"/>`,
      );
    }

    // Riss im Brett
    if (random() < 0.35) {
      const cx = random() * width;
      parts.push(
        `<path d="M${cx.toFixed(0)} ${y + 8} l4 ${plankHeight / 2} l-3 ${plankHeight / 2 - 8}" stroke="#140c04" stroke-width="1.5" fill="none"/>`,
      );
    }

    // Brett-Stoßkante
    const jointX = random() * width;
    parts.push(
      `<rect x="${jointX.toFixed(0)}" y="${y}" width="2" height="${plankHeight}" fill="${SEAM_COLOR}"/>`,
    );

    // Fugen
    parts.push(`<rect x="0" y="${y}" width="${width}" height="2" fill="${SEAM_COLOR}"/>`);
    parts.push(
      `<rect x="0" y="${y + plankHeight - 2}" width="${width}" height="2" fill="#ffffff0d"/>`,
    );
  }

  // abgeplatzte Stellen
  for (let i = 0; i < 12; i++) {
    const x = random() * width;
    const y = random() * height;
    parts.push(
      `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(4 + random() * 6).toFixed(0)}" height="${(2 + random() * 3).toFixed(0)}" fill="#140c04" opacity="0.5"/>`,
    );
  }

  // feine Kratzer über die Bretter
  for (let i = 0; i < 10; i++) {
    const x = random() * width;
    const y = random() * height;
    const len = 14 + random() * 36;
    parts.push(
      `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${len.toFixed(0)} ${(random() * 4 - 2).toFixed(1)}" stroke="#140c04" stroke-opacity="0.35" stroke-width="1" fill="none"/>`,
    );
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    parts.join("") +
    `</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
