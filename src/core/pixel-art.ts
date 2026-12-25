export interface PixelSprite {
  /** Zeichen → Farbe (".", bleibt transparent). */
  palette: Record<string, string>;
  /** Zeilen aus Zeichen, alle gleich lang. */
  rows: string[];
  /** Spiegelt jede Zeile horizontal (nur die linke Hälfte zeichnen). */
  mirror?: boolean;
}

/** Wandelt einen Pixel-Sprite in ein scharfes SVG um (Zeilen werden zusammengefasst). */
export function pixelSpriteToSvg(sprite: PixelSprite, size = 128): string {
  const rows = sprite.mirror
    ? sprite.rows.map((row) => row + [...row].reverse().join(""))
    : sprite.rows;

  const height = rows.length;
  const width = Math.max(...rows.map((row) => row.length));

  const rects: string[] = [];

  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const char = row[x];
      let runEnd = x + 1;
      while (runEnd < row.length && row[runEnd] === char) runEnd += 1;

      const color = sprite.palette[char];
      if (color) {
        rects.push(
          `<rect x="${x}" y="${y}" width="${runEnd - x}" height="1" fill="${color}"/>`,
        );
      }
      x = runEnd;
    }
  });

  return (
    `<svg class="pixel-sprite" viewBox="0 0 ${width} ${height}" ` +
    `width="${size}" height="${size}" shape-rendering="crispEdges" ` +
    `xmlns="http://www.w3.org/2000/svg">${rects.join("")}</svg>`
  );
}
