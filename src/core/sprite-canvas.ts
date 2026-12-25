/** Mini-Rasterizer für prozedurale Pixel-Art (Formen + automatische Außenlinie). */
export class SpriteCanvas {
  readonly width: number;
  readonly height: number;
  private cells: (string | null)[];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.cells = new Array(width * height).fill(null);
  }

  set(x: number, y: number, color: string): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.cells[y * this.width + x] = color;
  }

  get(x: number, y: number): string | null {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return null;
    return this.cells[y * this.width + x];
  }

  fillRect(x: number, y: number, w: number, h: number, color: string): void {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.set(x + dx, y + dy, color);
      }
    }
  }

  fillEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string,
  ): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.set(x, y, color);
      }
    }
  }

  /** Außenlinie um alle gefüllten Bereiche ziehen. */
  outline(color: string): void {
    const outlineCells: [number, number][] = [];

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.get(x, y)) continue;

        const neighbors = [
          this.get(x - 1, y),
          this.get(x + 1, y),
          this.get(x, y - 1),
          this.get(x, y + 1),
        ];
        if (neighbors.some(Boolean)) outlineCells.push([x, y]);
      }
    }

    for (const [x, y] of outlineCells) this.set(x, y, color);
  }

  /** Zellen als Zeichen-Zeilen (Farbe → Zeichen aus der Palette). */
  toRows(palette: Record<string, string>): string[] {
    const charByColor = new Map(
      Object.entries(palette).map(([char, color]) => [color, char]),
    );

    const rows: string[] = [];
    for (let y = 0; y < this.height; y++) {
      let row = "";
      for (let x = 0; x < this.width; x++) {
        const color = this.get(x, y);
        row += color ? (charByColor.get(color) ?? "?") : ".";
      }
      rows.push(row);
    }
    return rows;
  }
}
