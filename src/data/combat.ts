/** Balancing- und Inhaltsdaten für den Kampf. */

export interface MonsterDefinition {
  name: string;
  weight: number;
  sprite: string;
}

export interface AreaDefinition {
  id: string;
  name: string;
  fromZone: number;
  toZone: number;
  monsters: MonsterDefinition[];
  /** Einzigartige Bosse des Gebiets (eigene Namen, eigene Sprites). */
  bosses: MonsterDefinition[];
}

/**
 * Gebiete: Zonen-Bereiche mit eigenem Monster- und Boss-Pool.
 * Innerhalb eines Gebiets wird gewichtet zufällig gezogen.
 */
export const AREAS: AreaDefinition[] = [
  {
    id: "forest",
    name: "Wald",
    fromZone: 1,
    toZone: 25,
    monsters: [
      { name: "Wolf", weight: 6, sprite: "🐺" },
      { name: "Werwolf", weight: 3, sprite: "🌕" },
      { name: "Wildschwein", weight: 2, sprite: "🐗" },
      { name: "Riesenspinne", weight: 2, sprite: "🕷️" },
      { name: "Goblin", weight: 2, sprite: "👺" },
      { name: "Füchsin", weight: 2, sprite: "🦊" },
      { name: "Bär", weight: 1, sprite: "🐻" },
      { name: "Waldschrat", weight: 1, sprite: "🧌" },
      { name: "Waldkauz", weight: 1, sprite: "🦉" },
      { name: "Riesenkäfer", weight: 2, sprite: "🪲" },
      { name: "Hirschbock", weight: 3, sprite: "🦌" },
      { name: "Pilzling", weight: 2, sprite: "🍄" },
      { name: "Waldelfe", weight: 1, sprite: "🧚" },
      { name: "Waldluchs", weight: 2, sprite: "🐆" },
      { name: "Efeugolem", weight: 1, sprite: "🪴" },
      { name: "Waldschwalbe", weight: 2, sprite: "🐦" },
      { name: "Moosgolem", weight: 1, sprite: "🗿" },
    ],
    bosses: [
      { name: "Waldgeist", weight: 2, sprite: "🌳" },
      { name: "Baumriese", weight: 1, sprite: "🌲" },
      { name: "Alpha-Wolf", weight: 1, sprite: "🐺" },
      { name: "Dornenwolf", weight: 1, sprite: "🦔" },
      { name: "Waldkönigin", weight: 1, sprite: "🍃" },
      { name: "Urwaldriesin", weight: 1, sprite: "🌴" },
    ],
  },
  {
    id: "ruins",
    name: "Alte Ruinen",
    fromZone: 26,
    toZone: 50,
    monsters: [
      { name: "Skelett", weight: 5, sprite: "💀" },
      { name: "Zombie", weight: 3, sprite: "🧟" },
      { name: "Fledermaus", weight: 2, sprite: "🦇" },
      { name: "Golem", weight: 2, sprite: "🪨" },
      { name: "Fluchgeist", weight: 2, sprite: "👻" },
      { name: "Riesenratte", weight: 2, sprite: "🐀" },
      { name: "Kultist", weight: 1, sprite: "🕯️" },
      { name: "Verfluchte Rüstung", weight: 1, sprite: "🛡️" },
      { name: "Gruftspinne", weight: 2, sprite: "🕷️" },
      { name: "Knochengolem", weight: 2, sprite: "🦴" },
      { name: "Gruftskorpion", weight: 2, sprite: "🦂" },
      { name: "Fluchrolle", weight: 1, sprite: "📜" },
      { name: "Grabsteinling", weight: 2, sprite: "🪦" },
      { name: "Gruftschlange", weight: 2, sprite: "🐍" },
      { name: "Skelettmagier", weight: 2, sprite: "💀" },
      { name: "Totenkäfer", weight: 1, sprite: "🪲" },
      { name: "Fluchritter", weight: 1, sprite: "⚔️" },
    ],
    bosses: [
      { name: "Lich-König", weight: 2, sprite: "☠️" },
      { name: "Gruftfürst", weight: 1, sprite: "⚰️" },
      { name: "Steinwächter", weight: 1, sprite: "🗿" },
      { name: "Vampirfürst", weight: 1, sprite: "🧛" },
      { name: "Gruftorakel", weight: 1, sprite: "🔮" },
      { name: "Knochendrache", weight: 1, sprite: "🐲" },
    ],
  },
  {
    id: "swamp",
    name: "Nebelsumpf",
    fromZone: 51,
    toZone: 75,
    monsters: [
      { name: "Sumpfschrate", weight: 4, sprite: "🧌" },
      { name: "Riesenechse", weight: 3, sprite: "🦎" },
      { name: "Giftnatter", weight: 3, sprite: "🐍" },
      { name: "Sumpfspinne", weight: 2, sprite: "🕷️" },
      { name: "Krokodil", weight: 2, sprite: "🐊" },
      { name: "Sumpfhexe", weight: 1, sprite: "🧙‍♀️" },
      { name: "Irrlicht", weight: 1, sprite: "✨" },
      { name: "Moorleiche", weight: 2, sprite: "🧟" },
      { name: "Giftschleim", weight: 2, sprite: "🟢" },
      { name: "Sumpfkröte", weight: 3, sprite: "🐸" },
      { name: "Mückenschwarm", weight: 2, sprite: "🦟" },
      { name: "Blutegel", weight: 1, sprite: "🪱" },
      { name: "Sumpfqualle", weight: 2, sprite: "🪼" },
      { name: "Schlammwurm", weight: 2, sprite: "🪱" },
      { name: "Nebelkrähe", weight: 1, sprite: "🐦‍⬛" },
      { name: "Moorhexenmeister", weight: 1, sprite: "🧙‍♂️" },
    ],
    bosses: [
      { name: "Sumpfhydra", weight: 2, sprite: "🐉" },
      { name: "Nebelwanderer", weight: 1, sprite: "🌫️" },
      { name: "Moorhexe", weight: 1, sprite: "🧙" },
      { name: "Schlammkoloss", weight: 1, sprite: "🗿" },
      { name: "Schilfkönigin", weight: 1, sprite: "🪷" },
      { name: "Abgrundwurm", weight: 1, sprite: "🐍" },
    ],
  },
  {
    id: "mountains",
    name: "Bergland",
    fromZone: 76,
    toZone: 100,
    monsters: [
      { name: "Oger", weight: 3, sprite: "👹" },
      { name: "Steingolem", weight: 3, sprite: "🪨" },
      { name: "Berglöwe", weight: 2, sprite: "🦁" },
      { name: "Greif", weight: 2, sprite: "🦅" },
      { name: "Troll", weight: 2, sprite: "🧌" },
      { name: "Frostwolf", weight: 2, sprite: "🐺" },
      { name: "Drache", weight: 1, sprite: "🐉" },
      { name: "Steinbock", weight: 2, sprite: "🐐" },
      { name: "Lawinenriese", weight: 1, sprite: "🌨️" },
      { name: "Gletscherbär", weight: 2, sprite: "🐻‍❄️" },
      { name: "Schneehase", weight: 2, sprite: "🐇" },
      { name: "Kristallnatter", weight: 1, sprite: "🐍" },
      { name: "Steinadler", weight: 2, sprite: "🦅" },
      { name: "Eisgolem", weight: 2, sprite: "🧊" },
      { name: "Bergziege", weight: 1, sprite: "🐐" },
      { name: "Geröllspinne", weight: 1, sprite: "🕷️" },
    ],
    bosses: [
      { name: "Bergdrache", weight: 2, sprite: "🐲" },
      { name: "Gipfelwächter", weight: 1, sprite: "🗻" },
      { name: "Steinriese", weight: 1, sprite: "🗿" },
      { name: "Frostriese", weight: 1, sprite: "🧊" },
      { name: "Bergkönig", weight: 1, sprite: "⛰️" },
      { name: "Wolkenriese", weight: 1, sprite: "☁️" },
    ],
  },
  {
    id: "coast",
    name: "Küstenland",
    fromZone: 101,
    toZone: 125,
    monsters: [
      { name: "Pirat", weight: 3, sprite: "🏴‍☠️" },
      { name: "Riesenkrabbe", weight: 3, sprite: "🦀" },
      { name: "Sirene", weight: 2, sprite: "🧜" },
      { name: "Nebelhai", weight: 2, sprite: "🦈" },
      { name: "Strandgolem", weight: 1, sprite: "🗿" },
      { name: "Sturmvogel", weight: 1, sprite: "🐦" },
      { name: "Delphin", weight: 2, sprite: "🐬" },
      { name: "Muschelgeist", weight: 1, sprite: "🐚" },
      { name: "Qualle", weight: 2, sprite: "🪼" },
      { name: "Strandläufer", weight: 1, sprite: "🦩" },
      { name: "Tintenfisch", weight: 2, sprite: "🦑" },
      { name: "Riesenqualle", weight: 2, sprite: "🪼" },
      { name: "Tiefseeangler", weight: 1, sprite: "🎣" },
    ],
    bosses: [
      { name: "Leviathan", weight: 2, sprite: "🐋" },
      { name: "Piratenfürstin", weight: 1, sprite: "🦜" },
      { name: "Meereskönig", weight: 1, sprite: "🔱" },
      { name: "Seeschlange", weight: 1, sprite: "🐍" },
      { name: "Sturmkapitänin", weight: 1, sprite: "⛈️" },
    ],
  },
  {
    id: "dragonridge",
    name: "Drachenkamm",
    fromZone: 126,
    toZone: 150,
    monsters: [
      { name: "Junge Drachin", weight: 3, sprite: "🐲" },
      { name: "Feuerelementar", weight: 2, sprite: "🔥" },
      { name: "Drachenkultist", weight: 2, sprite: "🕯️" },
      { name: "Wyvern", weight: 2, sprite: "🦇" },
      { name: "Echsenkrieger", weight: 2, sprite: "🦎" },
      { name: "Vulkanriese", weight: 1, sprite: "🌋" },
      { name: "Rauchgeist", weight: 2, sprite: "💨" },
      { name: "Magmaschlange", weight: 2, sprite: "🐍" },
      { name: "Glutskorpion", weight: 1, sprite: "🦂" },
      { name: "Aschenwyrm", weight: 2, sprite: "🐲" },
      { name: "Glutläufer", weight: 1, sprite: "🦎" },
      { name: "Magmakäfer", weight: 1, sprite: "🪲" },
      { name: "Aschenfalke", weight: 1, sprite: "🦅" },
    ],
    bosses: [
      { name: "Urdrache", weight: 2, sprite: "🐉" },
      { name: "Flammenlord", weight: 1, sprite: "☄️" },
      { name: "Kristalldrache", weight: 1, sprite: "💎" },
      { name: "Magmadrache", weight: 1, sprite: "🌋" },
      { name: "Aschenphönix", weight: 1, sprite: "🔥" },
    ],
  },
  {
    id: "shadowland",
    name: "Schattenland",
    fromZone: 151,
    toZone: 175,
    monsters: [
      { name: "Schattengestalt", weight: 3, sprite: "👤" },
      { name: "Schattenwolf", weight: 2, sprite: "🐺" },
      { name: "Alptraum", weight: 2, sprite: "🐴" },
      { name: "Gespenst", weight: 2, sprite: "👻" },
      { name: "Dunkelhexe", weight: 1, sprite: "🧙" },
      { name: "Seelenfresser", weight: 1, sprite: "🕳️" },
      { name: "Schattenkater", weight: 2, sprite: "🐈‍⬛" },
      { name: "Kettengespenst", weight: 1, sprite: "⛓️" },
      { name: "Spiegelgeist", weight: 1, sprite: "🪞" },
      { name: "Schattenrabe", weight: 2, sprite: "🐦‍⬛" },
      { name: "Traumfresser", weight: 1, sprite: "🌫️" },
      { name: "Finsterelfe", weight: 1, sprite: "🧝" },
      { name: "Schattenskorpion", weight: 1, sprite: "🦂" },
    ],
    bosses: [
      { name: "Nachtfürst", weight: 2, sprite: "🌑" },
      { name: "Schattenkönigin", weight: 1, sprite: "👑" },
      { name: "Traumfürst", weight: 1, sprite: "💭" },
      { name: "Schattendrache", weight: 1, sprite: "🐉" },
      { name: "Alptraumkönigin", weight: 1, sprite: "🌑" },
    ],
  },
  {
    id: "wasteland",
    name: "Ödland",
    fromZone: 176,
    toZone: 200,
    monsters: [
      { name: "Dämon", weight: 3, sprite: "😈" },
      { name: "Drache", weight: 2, sprite: "🐉" },
      { name: "Schattengeist", weight: 2, sprite: "👻" },
      { name: "Oger", weight: 2, sprite: "👹" },
      { name: "Höllenhund", weight: 2, sprite: "🐺" },
      { name: "Golem", weight: 1, sprite: "🪨" },
      { name: "Feuerdämon", weight: 2, sprite: "🔥" },
      { name: "Chaosbrut", weight: 2, sprite: "🦠" },
      { name: "Schlundwurm", weight: 2, sprite: "🪱" },
      { name: "Verdammte Seele", weight: 2, sprite: "👤" },
      { name: "Höllenreiter", weight: 1, sprite: "🏇" },
      { name: "Leerenläufer", weight: 1, sprite: "🌀" },
      { name: "Höllenfürstin", weight: 1, sprite: "👹" },
      { name: "Aschenspinner", weight: 2, sprite: "🕷️" },
      { name: "Trümmergolem", weight: 1, sprite: "🗿" },
    ],
    bosses: [
      { name: "Erzdämon", weight: 2, sprite: "👿" },
      { name: "Der Namenlose", weight: 1, sprite: "👁️" },
      { name: "Schattenfürst", weight: 1, sprite: "🌑" },
      { name: "Weltenverschlinger", weight: 1, sprite: "🌀" },
      { name: "Leerenwächter", weight: 1, sprite: "🕳️" },
      { name: "Endzeitwächter", weight: 1, sprite: "⏳" },
    ],
  },
  {
    id: "ashfields",
    name: "Aschenfelder",
    fromZone: 201,
    toZone: 225,
    monsters: [
      { name: "Aschenwolf", weight: 3, sprite: "🐺" },
      { name: "Glutmaul", weight: 2, sprite: "🦎" },
      { name: "Rußschrate", weight: 1, sprite: "🧌" },
      { name: "Aschenrabe", weight: 2, sprite: "🐦‍⬛" },
      { name: "Funkenläufer", weight: 1, sprite: "🦊" },
      { name: "Schlackengolem", weight: 1, sprite: "🗿" },
    ],
    bosses: [
      { name: "Aschenlord", weight: 1, sprite: "👹" },
      { name: "Feuermutter", weight: 1, sprite: "🌋" },
    ],
  },
  {
    id: "crystaldeep",
    name: "Kristalltiefe",
    fromZone: 226,
    toZone: 250,
    monsters: [
      { name: "Kristallspinne", weight: 2, sprite: "🕷️" },
      { name: "Splitterläufer", weight: 1, sprite: "🦌" },
      { name: "Luminauge", weight: 1, sprite: "👁️" },
      { name: "Kristallgolem", weight: 2, sprite: "🗿" },
      { name: "Glitzerkäfer", weight: 1, sprite: "🪲" },
      { name: "Leuchteidechse", weight: 1, sprite: "🦎" },
    ],
    bosses: [
      { name: "Kristallkönigin", weight: 1, sprite: "👑" },
      { name: "Herz der Tiefe", weight: 1, sprite: "💠" },
    ],
  },
  {
    id: "stormpeaks",
    name: "Sturmspitzen",
    fromZone: 251,
    toZone: 275,
    monsters: [
      { name: "Sturmfalke", weight: 2, sprite: "🦅" },
      { name: "Donnerziege", weight: 1, sprite: "🐐" },
      { name: "Sturmluchs", weight: 1, sprite: "🐆" },
      { name: "Wolkenwanderer", weight: 1, sprite: "☁️" },
      { name: "Hagelhexe", weight: 1, sprite: "🧙‍♀️" },
      { name: "Windschlange", weight: 1, sprite: "🐍" },
    ],
    bosses: [
      { name: "Sturmkönig", weight: 1, sprite: "🌪️" },
      { name: "Himmelsdonner", weight: 1, sprite: "⚡" },
    ],
  },
  {
    id: "moonruins",
    name: "Mondruinen",
    fromZone: 276,
    toZone: 300,
    monsters: [
      { name: "Mondwächter", weight: 2, sprite: "🌙" },
      { name: "Silberfuchs", weight: 1, sprite: "🦊" },
      { name: "Ruinengeist", weight: 2, sprite: "👻" },
      { name: "Mondmotte", weight: 1, sprite: "🦋" },
      { name: "Staubfänger", weight: 1, sprite: "🧹" },
      { name: "Mondsteinling", weight: 1, sprite: "🪨" },
    ],
    bosses: [
      { name: "Mondkönigin", weight: 1, sprite: "👑" },
      { name: "Ruinenwächter", weight: 1, sprite: "🗿" },
    ],
  },
  {
    id: "sunkenport",
    name: "Versunkener Hafen",
    fromZone: 301,
    toZone: 325,
    monsters: [
      { name: "Ertrunkener", weight: 2, sprite: "🧟" },
      { name: "Hafensirene", weight: 1, sprite: "🧜‍♀️" },
      { name: "Schlickkrabbe", weight: 2, sprite: "🦀" },
      { name: "Wrackgeist", weight: 1, sprite: "👻" },
      { name: "Beißfisch", weight: 1, sprite: "🐟" },
      { name: "Ankerkrake", weight: 1, sprite: "🐙" },
    ],
    bosses: [
      { name: "Tiefenkapitän", weight: 1, sprite: "⚓" },
      { name: "Abgrundwal", weight: 1, sprite: "🐋" },
    ],
  },
  {
    id: "obsidianfort",
    name: "Obsidianfestung",
    fromZone: 326,
    toZone: 350,
    monsters: [
      { name: "Obsidianwächter", weight: 2, sprite: "🗿" },
      { name: "Klingenläufer", weight: 1, sprite: "⚔️" },
      { name: "Pechgolem", weight: 1, sprite: "🪨" },
      { name: "Festungsskorpion", weight: 1, sprite: "🦂" },
      { name: "Schwarzalchimist", weight: 1, sprite: "⚗️" },
      { name: "Rissenschleicher", weight: 1, sprite: "🐈‍⬛" },
    ],
    bosses: [
      { name: "Obsidianlord", weight: 1, sprite: "🌑" },
      { name: "Festungskönig", weight: 1, sprite: "👑" },
    ],
  },
  {
    id: "voidrift",
    name: "Leerenriss",
    fromZone: 351,
    toZone: 375,
    monsters: [
      { name: "Rissläufer", weight: 2, sprite: "🌀" },
      { name: "Nichtsmaul", weight: 1, sprite: "👄" },
      { name: "Leerenmotte", weight: 1, sprite: "🦋" },
      { name: "Dunkelspinne", weight: 1, sprite: "🕷️" },
      { name: "Risswurm", weight: 2, sprite: "🪱" },
      { name: "Nachtfänger", weight: 1, sprite: "🥷" },
    ],
    bosses: [
      { name: "Herz des Nichts", weight: 1, sprite: "🕳️" },
      { name: "Risslord", weight: 1, sprite: "🌑" },
    ],
  },
  {
    id: "titanrealm",
    name: "Titanenreich",
    fromZone: 376,
    toZone: 400,
    monsters: [
      { name: "Titanenjunge", weight: 1, sprite: "🦖" },
      { name: "Bergriese", weight: 2, sprite: "🧌" },
      { name: "Sturmadler", weight: 1, sprite: "🦅" },
      { name: "Erdbebenwurm", weight: 1, sprite: "🪱" },
      { name: "Gipfelgolem", weight: 2, sprite: "🗿" },
      { name: "Wolkenläufer", weight: 1, sprite: "🐐" },
    ],
    bosses: [
      { name: "Titanenkönig", weight: 1, sprite: "👑" },
      { name: "Urtitan", weight: 1, sprite: "🗿" },
    ],
  },
  {
    id: "starcrown",
    name: "Sternenkrone",
    fromZone: 401,
    toZone: 425,
    monsters: [
      { name: "Sternenläufer", weight: 1, sprite: "🦌" },
      { name: "Kometenbestie", weight: 2, sprite: "☄️" },
      { name: "Lichtwächter", weight: 1, sprite: "🌟" },
      { name: "Sternenspinne", weight: 1, sprite: "🕷️" },
      { name: "Astrale Echse", weight: 1, sprite: "🦎" },
      { name: "Himmelsfuchs", weight: 1, sprite: "🦊" },
    ],
    bosses: [
      { name: "Sternenkönig", weight: 1, sprite: "👑" },
      { name: "Astraldrache", weight: 1, sprite: "🐉" },
    ],
  },
  {
    id: "endgate",
    name: "Endtor",
    fromZone: 426,
    toZone: 450,
    monsters: [
      { name: "Torwächter", weight: 2, sprite: "🗿" },
      { name: "Flammenläufer", weight: 1, sprite: "🔥" },
      { name: "Aschenritter", weight: 1, sprite: "⚔️" },
      { name: "Endglut", weight: 1, sprite: "🌋" },
      { name: "Totenglocke", weight: 1, sprite: "🔔" },
      { name: "Letzter Wolf", weight: 1, sprite: "🐺" },
    ],
    bosses: [
      { name: "Torhüter des Endes", weight: 1, sprite: "🚪" },
      { name: "Endflamme", weight: 1, sprite: "🔥" },
    ],
  },
  {
    id: "dawnshards",
    name: "Morgensplitter",
    fromZone: 451,
    toZone: 475,
    monsters: [
      { name: "Morgensänger", weight: 1, sprite: "🐦" },
      { name: "Lichtläufer", weight: 1, sprite: "🦌" },
      { name: "Splittergeist", weight: 1, sprite: "👻" },
      { name: "Sonnenjünger", weight: 1, sprite: "☀️" },
      { name: "Dämmerungsfalke", weight: 1, sprite: "🦅" },
      { name: "Erstlichtwurm", weight: 1, sprite: "🪱" },
    ],
    bosses: [
      { name: "Morgenkönig", weight: 1, sprite: "🌅" },
      { name: "Erstes Licht", weight: 1, sprite: "✨" },
    ],
  },
  {
    id: "infinity",
    name: "Das Unendliche Meer",
    fromZone: 476,
    toZone: Infinity,
    monsters: [
      { name: "Unendlichkeitsauge", weight: 1, sprite: "👁️" },
      { name: "Zeitenläufer", weight: 2, sprite: "⏳" },
      { name: "Endloswurm", weight: 1, sprite: "🪱" },
      { name: "Nichtsbestie", weight: 1, sprite: "🦠" },
      { name: "Ewiger Wächter", weight: 1, sprite: "🗿" },
      { name: "Sternenmeer", weight: 1, sprite: "🌌" },
    ],
    bosses: [
      { name: "Der Unendliche", weight: 1, sprite: "♾️" },
      { name: "Anfang und Ende", weight: 1, sprite: "🌀" },
    ],
  },
];

export const MONSTERS_PER_ZONE = 10;

/** Monster-HP pro Zone: ZONE_HP_BASE × ZONE_HP_GROWTH^(Zone − 1). */
export const ZONE_HP_BASE = 10;
export const ZONE_HP_GROWTH = 1.35;

/** Anteil der Monster-HP, der beim Kill als Gold ausgeschüttet wird. */
export const GOLD_REWARD_RATE = 0.12;

/** Jede 5. Zone endet mit einem Boss. */
export const BOSS_INTERVAL = 5;

/** Boss hat das 5-fache an HP eines normalen Monsters. */
export const BOSS_HP_MULTIPLIER = 5;

/** Zeitlimit für einen Boss-Kampf in Sekunden. */
export const BOSS_TIMER_SECONDS = 30;

/** Gold-Belohnung für einen Boss (× normaler Kill). */
export const BOSS_GOLD_MULTIPLIER = 10;

/** Abklingzeit bis zum Boss-Retry nach einer Niederlage. */
export const BOSS_RETRY_COOLDOWN_SECONDS = 5;

/** Boss-Raid: Zeitlimit und Abklingzeiten (HP kommen aus den Raid-Boss-Daten). */
export const RAID_TIMER_SECONDS = 180;
export const RAID_GOLD_MULTIPLIER = 25;
export const RAID_ARTIFACT_ROLLS = 2;
export const RAID_COOLDOWN_WIN_MS = 60 * 60 * 1000;
export const RAID_COOLDOWN_LOSS_MS = 15 * 60 * 1000;

/** Seltene Währung (Sternensplitter): Drop-Chance pro besiegtem Gegner. */
export const SHARD_DROP_CHANCE = 1 / 200;

/** Splitter droppen nur in den 10 höchsten erreichten Zonen. */
export const SHARD_TOP_ZONES = 10;

/** Seltener Phönix-Elitegegner im Drachenkamm. */
export const PHOENIX_SPAWN_CHANCE = 0.01;
export const PHOENIX_HP_MULTIPLIER = 10;

/** Klick-Krit: Chance und Schadensmultiplikator. */
export const CLICK_CRIT_CHANCE = 0.05;
export const CLICK_CRIT_MULTIPLIER = 1.75;

/** Seltene Rekrutierungs-Ticket-Drops bei Bossen ab dieser Zone. */
export const TICKET_DROP_MIN_ZONE = 150;
export const TICKET_DROP_BASE_CHANCE = 0.005;
export const TICKET_DROP_CHANCE_PER_ZONE = 0.0005;
export const TICKET_DROP_MAX_CHANCE = 0.05;
