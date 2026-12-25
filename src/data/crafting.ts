export interface MaterialDefinition {
  id: string;
  name: string;
  sprite: string;
}

export const MATERIALS: MaterialDefinition[] = [
  { id: "elf-dust", name: "Elfenstaub", sprite: "✨" },
  { id: "moon-glass", name: "Mondglas", sprite: "🌙" },
  { id: "rune-shard", name: "Runensplitter", sprite: "🔹" },
  { id: "phoenix-ash", name: "Phönixasche", sprite: "🔥" },
  { id: "dragon-scale", name: "Drachenschuppe", sprite: "🐉" },
  { id: "star-fragment", name: "Sternensplitter", sprite: "🌟" },

  // Regions-Essenzen (allgemeine Drops der Gebiete)
  { id: "nature-essence", name: "Natur-Essenz", sprite: "🌿" },
  { id: "ancient-essence", name: "Uralte Essenz", sprite: "🏺" },
  { id: "swamp-essence", name: "Sumpf-Essenz", sprite: "🫧" },
  { id: "stone-essence", name: "Fels-Essenz", sprite: "⛰️" },
  { id: "sea-essence", name: "Meeres-Essenz", sprite: "🌊" },
  { id: "ember-essence", name: "Glut-Essenz", sprite: "🔥" },
  { id: "shadow-essence", name: "Schatten-Essenz", sprite: "🌑" },
  { id: "void-essence", name: "Leer-Essenz", sprite: "🕳️" },

  // Gegner-spezifische Drops
  { id: "wolf-fang", name: "Wolfszahn", sprite: "🦷" },
  { id: "wolf-pelt", name: "Wolfspelz", sprite: "🧶" },
  { id: "moon-shard", name: "Mondsplitter", sprite: "🌙" },
  { id: "goblin-coin", name: "Goblin-Münze", sprite: "🪙" },
  { id: "bear-claw", name: "Bärenkralle", sprite: "🐾" },
  { id: "bone-dust", name: "Knochenstaub", sprite: "🦴" },
  { id: "cursed-bone", name: "Verfluchter Knochen", sprite: "☠️" },
  { id: "grave-mold", name: "Grabpilz", sprite: "🍄" },
  { id: "spider-silk", name: "Spinnenseide", sprite: "🕸️" },
  { id: "stone-core", name: "Steinkern", sprite: "🪨" },
  { id: "spirit-wood", name: "Geisterholz", sprite: "🌳" },
  { id: "fox-tail", name: "Fuchsschwanz", sprite: "🦊" },
  { id: "boar-tusk", name: "Eberzahn", sprite: "🐗" },
  { id: "beetle-shell", name: "Käferpanzer", sprite: "🪲" },
  { id: "bat-wing", name: "Fledermausflügel", sprite: "🦇" },
  { id: "croc-tooth", name: "Krokodilzahn", sprite: "🐊" },
  { id: "griffin-feather", name: "Greifenfeder", sprite: "🪶" },
  { id: "frost-pelt", name: "Frostpelz", sprite: "❄️" },
  { id: "siren-scale", name: "Sirenenschuppe", sprite: "🧜" },
  { id: "troll-blood", name: "Trollblut", sprite: "🩸" },
  { id: "vampire-dust", name: "Vampirstaub", sprite: "🧛" },

  // Essenzen der neuen Gebiete (ab Zone 201)
  { id: "ash-essence", name: "Aschen-Essenz", sprite: "🌋" },
  { id: "crystal-essence", name: "Kristall-Essenz", sprite: "💎" },
  { id: "storm-essence", name: "Sturm-Essenz", sprite: "⛈️" },
  { id: "moon-essence", name: "Mond-Essenz", sprite: "🌙" },
  { id: "drowned-essence", name: "Ertrunkene Essenz", sprite: "⚓" },
  { id: "obsidian-essence", name: "Obsidian-Essenz", sprite: "🖤" },
  { id: "rift-essence", name: "Riss-Essenz", sprite: "🕳️" },
  { id: "titan-essence", name: "Titanen-Essenz", sprite: "⛰️" },
  { id: "star-essence", name: "Sternen-Essenz", sprite: "⭐" },
  { id: "end-essence", name: "End-Essenz", sprite: "🔥" },
  { id: "dawn-essence", name: "Morgen-Essenz", sprite: "🌅" },
  { id: "infinity-essence", name: "Unendlichkeits-Essenz", sprite: "♾️" },

  // Spezielle Drops der neuen Gebiete
  { id: "thunder-feather", name: "Blitzfeder", sprite: "🪶" },
  { id: "void-crystal", name: "Leerenkristall", sprite: "🟣" },
  { id: "titan-core", name: "Titankern", sprite: "🟤" },
];

export interface Recipe {
  id: string;
  name: string;
  description: string;
  resultArtifactId: string;
  materials: Record<string, number>;
  grimoireCost: number;
  /** Zusätzliche Traumstaub-Kosten (Schlafkammer-Währung, z. B. Elfenstab). */
  dreamDustCost?: number;
  /** Erst ab dieser höchsten erreichten Zone herstellbar (z. B. Elfenstab: 450). */
  minZone?: number;
}

export const RECIPES: Recipe[] = [
  {
    id: "elfin-staff",
    name: "Stab der Elfin",
    description: "Das mächtigste Artefakt – nur einmal herstellbar, aus den Tiefen der Zonen 300–450. Mit 40 Traumstaub verfeinert.",
    resultArtifactId: "elfin-staff",
    materials: { "elf-dust": 25, "obsidian-essence": 12, "void-crystal": 10, "titan-core": 8, "end-essence": 15 },
    grimoireCost: 15,
    dreamDustCost: 40,
  },
  {
    id: "phoenix-feather",
    name: "Phönixfeder",
    description: "Aus glühender Asche geboren – verleiht Flügel aus ewiger Flamme.",
    resultArtifactId: "phoenix-feather",
    materials: { "phoenix-ash": 12, "elf-dust": 8, "rune-shard": 6 },
    grimoireCost: 2,
  },
  {
    id: "star-blade",
    name: "Sternenklinge",
    description: "Geschmiedet aus gefallenem Sternenlicht – scharf genug, um die Nacht zu teilen.",
    resultArtifactId: "star-blade",
    materials: { "star-fragment": 18, "dragon-scale": 10, "moon-glass": 8 },
    grimoireCost: 3,
  },
  {
    id: "silver-rings",
    name: "Silberringe",
    description: "Geschmiedet aus Wolfszähnen und Mondsplittern.",
    resultArtifactId: "silver-rings",
    materials: { "wolf-fang": 10, "nature-essence": 5, "moon-shard": 2 },
    grimoireCost: 1,
  },
  {
    id: "rune-stone",
    name: "Runenstein",
    description: "Erwächst aus Steinkernen und Knochenstaub.",
    resultArtifactId: "rune-stone",
    materials: { "stone-core": 10, "stone-essence": 8, "bone-dust": 5 },
    grimoireCost: 2,
  },
  {
    id: "moon-veil",
    name: "Mondschleier",
    description: "Gewebt aus Mondsplittern, Schatten-Essenzen und Spinnenseide.",
    resultArtifactId: "moon-veil",
    materials: { "moon-shard": 6, "shadow-essence": 12, "spider-silk": 4 },
    grimoireCost: 4,
  },
  {
    id: "flame-chalice",
    name: "Flammenkelch",
    description: "Geschmiedet aus Glut-Essenzen und Phönixasche.",
    resultArtifactId: "flame-chalice",
    materials: { "ember-essence": 10, "phoenix-ash": 6, "rune-shard": 4 },
    grimoireCost: 2,
  },
  {
    id: "mana-crystal",
    name: "Manakristall",
    description: "Gewachsen aus Mondglas und Runensplittern.",
    resultArtifactId: "mana-crystal",
    materials: { "moon-glass": 8, "rune-shard": 5, "nature-essence": 6 },
    grimoireCost: 1,
  },
  {
    id: "gold-crown",
    name: "Goldkrone",
    description: "Die Krone der Gildenkönige – mit Traumstaub aus der Schlafkammer vollendet.",
    resultArtifactId: "gold-crown",
    materials: { "dragon-scale": 12, "star-fragment": 8, "elf-dust": 12 },
    grimoireCost: 4,
    dreamDustCost: 10,
  },
  {
    id: "sun-blade",
    name: "Sonnenklinge",
    description: "Im ersten Licht der Morgensplitter geschmiedet.",
    resultArtifactId: "sun-blade",
    materials: { "dawn-essence": 12, "star-fragment": 8, "dragon-scale": 10 },
    grimoireCost: 4,
    dreamDustCost: 10,
  },
  {
    id: "archmage-staff",
    name: "Erzmagierstab",
    description: "Gewachsen in den Mondruinen, gekrönt von einem Leerenkristall.",
    resultArtifactId: "archmage-staff",
    materials: { "moon-essence": 12, "rune-shard": 8, "void-crystal": 6 },
    grimoireCost: 4,
    dreamDustCost: 10,
  },
  {
    id: "storm-gauntlet",
    name: "Sturmhandschuh",
    description: "Handschuh aus Sturm-Leder und Blitzfedern der Sturmspitzen.",
    resultArtifactId: "storm-gauntlet",
    materials: { "storm-essence": 15, "thunder-feather": 8, "ember-essence": 8 },
    grimoireCost: 5,
    dreamDustCost: 15,
  },
  {
    id: "titan-heart",
    name: "Titanenherz",
    description: "Ein Kern aus dem Titanenreich, der nie aufhört zu schlagen.",
    resultArtifactId: "titan-heart",
    materials: { "titan-essence": 15, "titan-core": 8, "stone-essence": 10 },
    grimoireCost: 5,
    dreamDustCost: 15,
  },
  {
    id: "shadow-cloak",
    name: "Schattenmantel",
    description: "Gewebt aus Schatten- und Leeren-Essenzen, gesäumt mit Leerenkristallen.",
    resultArtifactId: "shadow-cloak",
    materials: { "shadow-essence": 15, "void-essence": 10, "void-crystal": 8 },
    grimoireCost: 4,
    dreamDustCost: 10,
  },
  {
    id: "dragon-eye",
    name: "Drachenauge",
    description: "Das Auge eines uralten Drachen, gefasst am Endtor.",
    resultArtifactId: "dragon-eye",
    materials: { "dragon-scale": 15, "star-fragment": 10, "end-essence": 12 },
    grimoireCost: 4,
    dreamDustCost: 10,
  },
];
