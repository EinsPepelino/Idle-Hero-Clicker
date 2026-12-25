export interface ThemeDefinition {
  id: string;
  name: string;
}

/**
 * Farbpaletten für das UI – frei mit jedem Stil kombinierbar.
 * CSS: `body[data-color="<id>"]` bzw. `.color-preview--<id>`.
 */
export const COLOR_THEMES: ThemeDefinition[] = [
  { id: "classic", name: "Klassisch" },
  { id: "colorful", name: "Bunt" },
  { id: "forest", name: "Wald" },
  { id: "bloodmoon", name: "Blutmond" },
  { id: "ocean", name: "Ozean" },
  { id: "parchment", name: "Pergament" },
];

/**
 * Struktur-Stile (Rahmen, Schatten, Schrift) – unabhängig von der Farbe.
 * CSS: `body[data-style="<id>"]` bzw. `.style-preview--<id>`.
 */
export const STYLE_THEMES: ThemeDefinition[] = [
  { id: "default", name: "Standard" },
  { id: "pixel", name: "Pixel-Retro" },
  { id: "neon", name: "Neon" },
  { id: "glass", name: "Glas" },
  { id: "crystal", name: "Kristall" },
  { id: "royal", name: "Königlich" },
];

/**
 * Schriftarten – eigene Kategorie, unabhängig von Farbe und Stil.
 * CSS: `body[data-font="<id>"]` bzw. `.font-preview--<id>`.
 */
export const FONT_THEMES: ThemeDefinition[] = [
  { id: "default", name: "Standard" },
  { id: "serif", name: "Serifen" },
  { id: "mono", name: "Monospace" },
  { id: "playful", name: "Verspielt" },
  { id: "pixel", name: "Pixel-Art" },
  { id: "hand", name: "Handschrift" },
];

/** Designs für den Kampfbereich – unabhängig vom UI-Design wählbar. */
export const BATTLE_THEMES: ThemeDefinition[] = [
  { id: "plain", name: "Standard" },
  { id: "starry", name: "Sternenhimmel" },
  { id: "dungeon", name: "Dungeon" },
  { id: "volcano", name: "Vulkan" },
];

/**
 * Gesamt-Designs: setzen ALLE Einzeloptionen auf einmal
 * (nicht mit den Einzeloptionen kombinierbar).
 */
export interface OverallThemeDefinition {
  id: string;
  name: string;
  description: string;
  themeColor: string;
  themeStyle: string;
  themeFont: string;
  battleTheme: string;
}

/** Standard-Gesamt-Design: Neue Spiele starten mit „Loot Loop“. */
export const DEFAULT_OVERALL_THEME_ID = "lootloop";

export const OVERALL_THEMES: OverallThemeDefinition[] = [
  {
    id: "lootloop",
    name: "Loot Loop",
    description: "Cozy Pixel-Dungeon im 80er-Retro-Look (CRT-Glow, Scanlines).",
    themeColor: "classic",
    themeStyle: "pixel",
    themeFont: "pixel",
    battleTheme: "dungeon",
  },
];
