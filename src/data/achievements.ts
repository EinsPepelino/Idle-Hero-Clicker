import type { GameState } from "../core/state";

export type AchievementCondition =
  | { type: "monstersKilled"; amount: number }
  | { type: "bossesKilled"; amount: number }
  | { type: "maxZone"; amount: number }
  | { type: "prestiges"; amount: number }
  | { type: "artifactsFound"; amount: number }
  | { type: "raidsWon"; amount: number }
  | { type: "cities"; amount: number }
  | { type: "playtimeSeconds"; amount: number }
  | { type: "achievements"; amount: number }
  | { type: "adventurerLevels"; amount: number }
  | { type: "heroesOwned"; amount: number }
  | { type: "treeNodes"; amount: number }
  | { type: "expeditionsCompleted"; amount: number }
  | { type: "fusions"; amount: number }
  | { type: "lifetimeGold"; amount: number }
  | { type: "dreamDustEarned"; amount: number }
  | { type: "dreamDust"; amount: number }
  | { type: "offlineUpgradeLevels"; amount: number }
  | { type: "offlineSessions"; amount: number }
  | { type: "elfinStaffCrafted" }
  | { type: "devTools" }
  | { type: "allAchievements" };

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  condition: AchievementCondition;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // ---- Gegner ----
  { id: "first-blood", name: "Erste Schritte", description: "Besiege dein erstes Monster.", icon: "⚔️", category: "Gegner", condition: { type: "monstersKilled", amount: 1 } },
  { id: "hunter-100", name: "Waldläufer", description: "Besiege 100 Monster.", icon: "🐺", category: "Gegner", condition: { type: "monstersKilled", amount: 100 } },
  { id: "hunter-1000", name: "Monsterjäger", description: "Besiege 1.000 Monster.", icon: "🗡️", category: "Gegner", condition: { type: "monstersKilled", amount: 1000 } },
  { id: "hunter-10000", name: "Veteran", description: "Besiege 10.000 Monster.", icon: "🪓", category: "Gegner", condition: { type: "monstersKilled", amount: 10000 } },
  { id: "hunter-100000", name: "Legende", description: "Besiege 100.000 Monster.", icon: "👑", category: "Gegner", condition: { type: "monstersKilled", amount: 100000 } },
  { id: "hunter-1000000", name: "Mythos", description: "Besiege 1.000.000 Monster.", icon: "🔱", category: "Gegner", condition: { type: "monstersKilled", amount: 1000000 } },

  // ---- Bosse ----
  { id: "boss-first", name: "Bossbezwinger", description: "Besiege deinen ersten Boss.", icon: "💀", category: "Bosse", condition: { type: "bossesKilled", amount: 1 } },
  { id: "boss-10", name: "Bosskenner", description: "Besiege 10 Bosse.", icon: "🦴", category: "Bosse", condition: { type: "bossesKilled", amount: 10 } },
  { id: "boss-100", name: "Bossjäger", description: "Besiege 100 Bosse.", icon: "☠️", category: "Bosse", condition: { type: "bossesKilled", amount: 100 } },
  { id: "boss-1000", name: "Bosslord", description: "Besiege 1.000 Bosse.", icon: "👹", category: "Bosse", condition: { type: "bossesKilled", amount: 1000 } },

  // ---- Zonen ----
  { id: "zone-10", name: "Zonenwanderer", description: "Erreiche Zone 10.", icon: "🧭", category: "Zonen", condition: { type: "maxZone", amount: 10 } },
  { id: "zone-25", name: "Pfadfinder", description: "Erreiche Zone 25.", icon: "🗺️", category: "Zonen", condition: { type: "maxZone", amount: 25 } },
  { id: "zone-50", name: "Weit gereist", description: "Erreiche Zone 50.", icon: "🏕️", category: "Zonen", condition: { type: "maxZone", amount: 50 } },
  { id: "zone-75", name: "Sumpfgänger", description: "Erreiche Zone 75.", icon: "🌫️", category: "Zonen", condition: { type: "maxZone", amount: 75 } },
  { id: "zone-100", name: "Grenzgänger", description: "Erreiche Zone 100.", icon: "🏔️", category: "Zonen", condition: { type: "maxZone", amount: 100 } },
  { id: "zone-150", name: "Kammkletterer", description: "Erreiche Zone 150.", icon: "🐉", category: "Zonen", condition: { type: "maxZone", amount: 150 } },
  { id: "zone-200", name: "Unermüdlich", description: "Erreiche Zone 200.", icon: "🌋", category: "Zonen", condition: { type: "maxZone", amount: 200 } },
  { id: "zone-300", name: "Jenseits", description: "Erreiche Zone 300.", icon: "🌀", category: "Zonen", condition: { type: "maxZone", amount: 300 } },
  { id: "zone-500", name: "Endlos", description: "Erreiche Zone 500.", icon: "🌌", category: "Zonen", condition: { type: "maxZone", amount: 500 } },

  // ---- Prestige ----
  { id: "prestige-first", name: "Erste Wiedergeburt", description: "Führe deinen ersten Prestige-Reset durch.", icon: "🔮", category: "Prestige", condition: { type: "prestiges", amount: 1 } },
  { id: "prestige-3", name: "Dreifach geweiht", description: "Führe 3 Prestige-Resets durch.", icon: "🌙", category: "Prestige", condition: { type: "prestiges", amount: 3 } },
  { id: "prestige-10", name: "Seelenreisender", description: "Führe 10 Prestige-Resets durch.", icon: "✨", category: "Prestige", condition: { type: "prestiges", amount: 10 } },
  { id: "prestige-25", name: "Wiederkehrer", description: "Führe 25 Prestige-Resets durch.", icon: "📖", category: "Prestige", condition: { type: "prestiges", amount: 25 } },
  { id: "prestige-50", name: "Ruhmreich", description: "Führe 50 Prestige-Resets durch.", icon: "🏛️", category: "Prestige", condition: { type: "prestiges", amount: 50 } },
  { id: "prestige-100", name: "Sagenhaft", description: "Führe 100 Prestige-Resets durch.", icon: "🏆", category: "Prestige", condition: { type: "prestiges", amount: 100 } },

  // ---- Artefakte ----
  { id: "artifact-10", name: "Artefakt-Sammler", description: "Finde 10 Artefakte.", icon: "💎", category: "Artefakte", condition: { type: "artifactsFound", amount: 10 } },
  { id: "artifact-25", name: "Artefakt-Kenner", description: "Finde 25 Artefakte.", icon: "🔷", category: "Artefakte", condition: { type: "artifactsFound", amount: 25 } },
  { id: "artifact-50", name: "Artefakt-Meister", description: "Finde 50 Artefakte.", icon: "📿", category: "Artefakte", condition: { type: "artifactsFound", amount: 50 } },
  { id: "artifact-100", name: "Artefakt-Magier", description: "Finde 100 Artefakte.", icon: "🪄", category: "Artefakte", condition: { type: "artifactsFound", amount: 100 } },
  { id: "artifact-250", name: "Legendenhüter", description: "Finde 250 Artefakte.", icon: "🌟", category: "Artefakte", condition: { type: "artifactsFound", amount: 250 } },

  // ---- Raids ----
  { id: "raid-1", name: "Erstes Raid", description: "Gewinne deinen ersten Boss-Raid.", icon: "🏟️", category: "Raids", condition: { type: "raidsWon", amount: 1 } },
  { id: "raid-5", name: "Raid-Veteran", description: "Gewinne 5 Boss-Raids.", icon: "⚔️", category: "Raids", condition: { type: "raidsWon", amount: 5 } },
  { id: "raid-25", name: "Raid-Champion", description: "Gewinne 25 Boss-Raids.", icon: "🛡️", category: "Raids", condition: { type: "raidsWon", amount: 25 } },

  // ---- Städte ----
  { id: "city-1", name: "Städtereisender", description: "Reise in deine erste Stadt.", icon: "🏘️", category: "Städte", condition: { type: "cities", amount: 1 } },
  { id: "city-2", name: "Doppelstadt", description: "Reise in 2 Städte.", icon: "🏙️", category: "Städte", condition: { type: "cities", amount: 2 } },
  { id: "city-5", name: "Weltbummler", description: "Reise in 5 Städte.", icon: "🌍", category: "Städte", condition: { type: "cities", amount: 5 } },
  { id: "city-10", name: "Weltenwanderer", description: "Reise in 10 Städte.", icon: "🌐", category: "Städte", condition: { type: "cities", amount: 10 } },

  // ---- Spielzeit ----
  { id: "playtime-10min", name: "Neugierig", description: "Spiele 10 Minuten.", icon: "⏱️", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 600 } },
  { id: "playtime-1h", name: "Ausdauer", description: "Spiele eine Stunde.", icon: "⏳", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 3600 } },
  { id: "playtime-5h", name: "Langstrecke", description: "Spiele 5 Stunden.", icon: "🕰️", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 18000 } },
  { id: "playtime-10h", name: "Hingabe", description: "Spiele 10 Stunden.", icon: "⌛", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 36000 } },

  // ---- Abenteurer ----
  { id: "adv-10", name: "Erste Gefährten", description: "Erreiche insgesamt 10 Abenteurer-Level.", icon: "🧑‍🤝‍🧑", category: "Abenteurer", condition: { type: "adventurerLevels", amount: 10 } },
  { id: "adv-100", name: "Die Gilde wächst", description: "Erreiche insgesamt 100 Abenteurer-Level.", icon: "🏠", category: "Abenteurer", condition: { type: "adventurerLevels", amount: 100 } },
  { id: "adv-1000", name: "Veteranen", description: "Erreiche insgesamt 1.000 Abenteurer-Level.", icon: "🎖️", category: "Abenteurer", condition: { type: "adventurerLevels", amount: 1000 } },
  { id: "adv-10000", name: "Elite-Garde", description: "Erreiche insgesamt 10.000 Abenteurer-Level.", icon: "🏰", category: "Abenteurer", condition: { type: "adventurerLevels", amount: 10000 } },

  // ---- Helden ----
  { id: "hero-1", name: "Held der Stunde", description: "Rekrutiere deinen ersten Helden.", icon: "🦸", category: "Helden", condition: { type: "heroesOwned", amount: 1 } },
  { id: "hero-3", name: "Dreigestirn", description: "Besitze 3 Helden.", icon: "🛡️", category: "Helden", condition: { type: "heroesOwned", amount: 3 } },
  { id: "hero-5", name: "Fünf Helden", description: "Besitze 5 Helden.", icon: "🎻", category: "Helden", condition: { type: "heroesOwned", amount: 5 } },
  { id: "hero-10", name: "Heldenlegion", description: "Besitze 10 Helden.", icon: "⚔️", category: "Helden", condition: { type: "heroesOwned", amount: 10 } },

  // ---- Trees ----
  { id: "tree-5", name: "Setzling", description: "Lerne 5 Tree-Knoten.", icon: "🌱", category: "Trees", condition: { type: "treeNodes", amount: 5 } },
  { id: "tree-25", name: "Ranke", description: "Lerne 25 Tree-Knoten.", icon: "🌿", category: "Trees", condition: { type: "treeNodes", amount: 25 } },
  { id: "tree-50", name: "Jahrhunderteiche", description: "Lerne 50 Tree-Knoten.", icon: "🌳", category: "Trees", condition: { type: "treeNodes", amount: 50 } },
  { id: "tree-100", name: "Weltenbaum", description: "Lerne 100 Tree-Knoten.", icon: "🌲", category: "Trees", condition: { type: "treeNodes", amount: 100 } },

  // ---- Expeditionen ----
  { id: "exp-1", name: "Aufbruch", description: "Schließe deine erste Expedition ab.", icon: "🎒", category: "Expeditionen", condition: { type: "expeditionsCompleted", amount: 1 } },
  { id: "exp-10", name: "Erfahrener Späher", description: "Schließe 10 Expeditionen ab.", icon: "🧭", category: "Expeditionen", condition: { type: "expeditionsCompleted", amount: 10 } },
  { id: "exp-50", name: "Gildenlegende", description: "Schließe 50 Expeditionen ab.", icon: "🏆", category: "Expeditionen", condition: { type: "expeditionsCompleted", amount: 50 } },

  // ---- Fusion ----
  { id: "fuse-1", name: "Erste Verschmelzung", description: "Führe deine erste Artefakt-Fusion durch.", icon: "🔄", category: "Fusion", condition: { type: "fusions", amount: 1 } },
  { id: "fuse-10", name: "Fusionsschmied", description: "Führe 10 Fusionen durch.", icon: "⚗️", category: "Fusion", condition: { type: "fusions", amount: 10 } },
  { id: "fuse-50", name: "Alchemist der Macht", description: "Führe 50 Fusionen durch.", icon: "🧪", category: "Fusion", condition: { type: "fusions", amount: 50 } },

  // ---- Gold ----
  { id: "gold-1m", name: "Erster Reichtum", description: "Verdiene insgesamt 1 Million Gold.", icon: "💰", category: "Gold", condition: { type: "lifetimeGold", amount: 1e6 } },
  { id: "gold-1b", name: "Schatzkammer", description: "Verdiene insgesamt 1 Milliarde Gold.", icon: "🪙", category: "Gold", condition: { type: "lifetimeGold", amount: 1e9 } },
  { id: "gold-1t", name: "Billionär", description: "Verdiene insgesamt 1 Billion Gold.", icon: "💎", category: "Gold", condition: { type: "lifetimeGold", amount: 1e12 } },
  { id: "gold-1qa", name: "Quadrillionär", description: "Verdiene insgesamt 1 Billiarde Gold.", icon: "👑", category: "Gold", condition: { type: "lifetimeGold", amount: 1e15 } },

  // ---- Traumstaub / Schlafkammer ----
  { id: "dream-1", name: "Erste Träume", description: "Sammle insgesamt 1 Traumstaub.", icon: "🌙", category: "Traumstaub", condition: { type: "dreamDustEarned", amount: 1 } },
  { id: "dream-10", name: "Traumfänger", description: "Sammle insgesamt 10 Traumstaub.", icon: "🕸️", category: "Traumstaub", condition: { type: "dreamDustEarned", amount: 10 } },
  { id: "dream-50", name: "Traumschatz", description: "Sammle insgesamt 50 Traumstaub.", icon: "💤", category: "Traumstaub", condition: { type: "dreamDustEarned", amount: 50 } },
  { id: "dream-200", name: "Meister der Träume", description: "Sammle insgesamt 200 Traumstaub.", icon: "🦉", category: "Traumstaub", condition: { type: "dreamDustEarned", amount: 200 } },
  { id: "dream-500", name: "Ewiger Schläfer", description: "Sammle insgesamt 500 Traumstaub.", icon: "😴", category: "Traumstaub", condition: { type: "dreamDustEarned", amount: 500 } },
  { id: "dream-hold-25", name: "Gut verstaut", description: "Besitze 25 Traumstaub gleichzeitig.", icon: "🧰", category: "Traumstaub", condition: { type: "dreamDust", amount: 25 } },
  { id: "dream-hold-100", name: "Traumkapital", description: "Besitze 100 Traumstaub gleichzeitig.", icon: "🏦", category: "Traumstaub", condition: { type: "dreamDust", amount: 100 } },
  { id: "offline-upgrade-1", name: "Ausgeschlafen", description: "Kaufe dein erstes Traum-Upgrade-Level in der Schlafkammer.", icon: "🛏️", category: "Traumstaub", condition: { type: "offlineUpgradeLevels", amount: 1 } },
  { id: "offline-upgrade-10", name: "Traumweber", description: "Erreiche insgesamt 10 Traum-Upgrade-Level.", icon: "🧶", category: "Traumstaub", condition: { type: "offlineUpgradeLevels", amount: 10 } },
  { id: "offline-upgrade-19", name: "Tiefschlaf-Meister", description: "Schalte alle 19 Traum-Upgrade-Level frei.", icon: "🌌", category: "Traumstaub", condition: { type: "offlineUpgradeLevels", amount: 19 } },
  { id: "offline-session-1", name: "Willkommen zurück", description: "Kehre nach einer Offline-Session zurück (mind. 1 min AFK).", icon: "🌅", category: "Traumstaub", condition: { type: "offlineSessions", amount: 1 } },
  { id: "offline-session-10", name: "Regelmäßiger Schläfer", description: "Schließe 10 Offline-Sessions ab.", icon: "🕰️", category: "Traumstaub", condition: { type: "offlineSessions", amount: 10 } },
  { id: "offline-session-50", name: "Dauerträumer", description: "Schließe 50 Offline-Sessions ab.", icon: "☁️", category: "Traumstaub", condition: { type: "offlineSessions", amount: 50 } },
  { id: "elfin-staff-crafted", name: "Vollendet", description: "Stelle den Stab der Elfin her (mit Traumstaub verfeinert).", icon: "🪄", category: "Traumstaub", condition: { type: "elfinStaffCrafted" } },

  // ---- Erweiterungspaket: Endgame-Stufen ----
  { id: "hunter-5m", name: "Monsterflut", description: "Besiege 5.000.000 Monster.", icon: "🌊", category: "Gegner", condition: { type: "monstersKilled", amount: 5000000 } },
  { id: "hunter-10m", name: "Ausrottung", description: "Besiege 10.000.000 Monster.", icon: "🧹", category: "Gegner", condition: { type: "monstersKilled", amount: 10000000 } },
  { id: "hunter-25m", name: "Naturgewalt", description: "Besiege 25.000.000 Monster.", icon: "🌪️", category: "Gegner", condition: { type: "monstersKilled", amount: 25000000 } },
  { id: "boss-2500", name: "Bossmassiv", description: "Besiege 2.500 Bosse.", icon: "🏔️", category: "Bosse", condition: { type: "bossesKilled", amount: 2500 } },
  { id: "boss-5000", name: "Bossfluch", description: "Besiege 5.000 Bosse.", icon: "☄️", category: "Bosse", condition: { type: "bossesKilled", amount: 5000 } },
  { id: "boss-7500", name: "Endbossjäger", description: "Besiege 7.500 Bosse.", icon: "🎯", category: "Bosse", condition: { type: "bossesKilled", amount: 7500 } },
  { id: "zone-600", name: "Sechshundert", description: "Erreiche Zone 600.", icon: "🔢", category: "Zonen", condition: { type: "maxZone", amount: 600 } },
  { id: "zone-750", name: "Dreivierteltausend", description: "Erreiche Zone 750.", icon: "🚀", category: "Zonen", condition: { type: "maxZone", amount: 750 } },
  { id: "zone-1000", name: "Tausend", description: "Erreiche Zone 1.000.", icon: "💯", category: "Zonen", condition: { type: "maxZone", amount: 1000 } },
  { id: "prestige-150", name: "Ewige Wiederkehr", description: "Führe 150 Prestige-Resets durch.", icon: "♾️", category: "Prestige", condition: { type: "prestiges", amount: 150 } },
  { id: "prestige-250", name: "Phönixherz", description: "Führe 250 Prestige-Resets durch.", icon: "🔥", category: "Prestige", condition: { type: "prestiges", amount: 250 } },
  { id: "city-15", name: "Städtekenner", description: "Reise in 15 Städte.", icon: "🗺️", category: "Städte", condition: { type: "cities", amount: 15 } },
  { id: "city-25", name: "Kartograph", description: "Reise in 25 Städte.", icon: "🧭", category: "Städte", condition: { type: "cities", amount: 25 } },
  { id: "playtime-25h", name: "Marathon", description: "Spiele 25 Stunden.", icon: "🏃", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 90000 } },
  { id: "playtime-50h", name: "Ausdauerheld", description: "Spiele 50 Stunden.", icon: "🏅", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 180000 } },
  { id: "playtime-100h", name: "Lebenswerk", description: "Spiele 100 Stunden.", icon: "📜", category: "Spielzeit", condition: { type: "playtimeSeconds", amount: 360000 } },
  { id: "adv-25000", name: "Riesengilde", description: "Erreiche insgesamt 25.000 Abenteurer-Level.", icon: "👥", category: "Abenteurer", condition: { type: "adventurerLevels", amount: 25000 } },
  { id: "adv-50000", name: "Armee", description: "Erreiche insgesamt 50.000 Abenteurer-Level.", icon: "🐉", category: "Abenteurer", condition: { type: "adventurerLevels", amount: 50000 } },
  { id: "hero-15", name: "Fünfzehn Helden", description: "Besitze 15 Helden.", icon: "🦸‍♂️", category: "Helden", condition: { type: "heroesOwned", amount: 15 } },
  { id: "hero-20", name: "Alle Helden", description: "Besitze 20 Helden.", icon: "🌈", category: "Helden", condition: { type: "heroesOwned", amount: 20 } },
  { id: "tree-120", name: "Fast vollständig", description: "Lerne 120 Tree-Knoten.", icon: "🌲", category: "Trees", condition: { type: "treeNodes", amount: 120 } },
  { id: "tree-125", name: "Baummeister", description: "Lerne 125 Tree-Knoten.", icon: "👑", category: "Trees", condition: { type: "treeNodes", amount: 125 } },
  { id: "exp-100", name: "Expeditionsprofi", description: "Schließe 100 Expeditionen ab.", icon: "🎒", category: "Expeditionen", condition: { type: "expeditionsCompleted", amount: 100 } },
  { id: "exp-200", name: "Unermüdlicher Entdecker", description: "Schließe 200 Expeditionen ab.", icon: "🧭", category: "Expeditionen", condition: { type: "expeditionsCompleted", amount: 200 } },
  { id: "fuse-100", name: "Verschmelzungsmeister", description: "Führe 100 Fusionen durch.", icon: "🔗", category: "Fusion", condition: { type: "fusions", amount: 100 } },
  { id: "fuse-250", name: "Verschmelzungssage", description: "Führe 250 Fusionen durch.", icon: "💠", category: "Fusion", condition: { type: "fusions", amount: 250 } },
  { id: "gold-1tr", name: "Trillionär", description: "Verdiene insgesamt 1 Trillion Gold.", icon: "🏦", category: "Gold", condition: { type: "lifetimeGold", amount: 1e18 } },
  { id: "gold-1trl", name: "Trilliardär", description: "Verdiene insgesamt 1 Trilliarde Gold.", icon: "🌟", category: "Gold", condition: { type: "lifetimeGold", amount: 1e21 } },
  { id: "artifact-500", name: "Artefakt-Legende", description: "Finde 500 Artefakte.", icon: "🏛️", category: "Artefakte", condition: { type: "artifactsFound", amount: 500 } },
  { id: "artifact-750", name: "Schatzkammerwächter", description: "Finde 750 Artefakte.", icon: "🔐", category: "Artefakte", condition: { type: "artifactsFound", amount: 750 } },
  { id: "artifact-1000", name: "Tausend Fundstücke", description: "Finde 1.000 Artefakte.", icon: "💎", category: "Artefakte", condition: { type: "artifactsFound", amount: 1000 } },
  { id: "raid-100", name: "Raid-Großmeister", description: "Gewinne 100 Boss-Raids.", icon: "🏆", category: "Raids", condition: { type: "raidsWon", amount: 100 } },
  { id: "raid-250", name: "Raid-Mythos", description: "Gewinne 250 Boss-Raids.", icon: "📖", category: "Raids", condition: { type: "raidsWon", amount: 250 } },
  { id: "dream-2000", name: "Ozean aus Träumen", description: "Sammle insgesamt 2.000 Traumstaub.", icon: "🌊", category: "Traumstaub", condition: { type: "dreamDustEarned", amount: 2000 } },
  { id: "dream-hold-250", name: "Traumreserve", description: "Besitze 250 Traumstaub gleichzeitig.", icon: "🎒", category: "Traumstaub", condition: { type: "dreamDust", amount: 250 } },
  { id: "dream-hold-500", name: "Traumtresor", description: "Besitze 500 Traumstaub gleichzeitig.", icon: "🔒", category: "Traumstaub", condition: { type: "dreamDust", amount: 500 } },
  { id: "offline-session-200", name: "Schlafrhythmus", description: "Schließe 200 Offline-Sessions ab.", icon: "🛌", category: "Traumstaub", condition: { type: "offlineSessions", amount: 200 } },
  { id: "offline-session-500", name: "Meister des Schlafes", description: "Schließe 500 Offline-Sessions ab.", icon: "👑", category: "Traumstaub", condition: { type: "offlineSessions", amount: 500 } },
  { id: "collector-65", name: "Berühmtheit", description: "Schalte 65 Errungenschaften frei.", icon: "📸", category: "Sammler", condition: { type: "achievements", amount: 65 } },
  { id: "collector-80", name: "Ikone", description: "Schalte 80 Errungenschaften frei.", icon: "🗽", category: "Sammler", condition: { type: "achievements", amount: 80 } },
  { id: "collector-100", name: "Hundert Erfolge", description: "Schalte 100 Errungenschaften frei.", icon: "💯", category: "Sammler", condition: { type: "achievements", amount: 100 } },
  { id: "collector-115", name: "Fast perfekt", description: "Schalte 115 Errungenschaften frei.", icon: "✨", category: "Sammler", condition: { type: "achievements", amount: 115 } },

  // ---- Versteckt ----
  { id: "secret-dev", name: "Entwicklermodus", description: "Aktiviere die Dev-Tools.", icon: "🛠️", category: "Versteckt", condition: { type: "devTools" } },

  // ---- Sammler (Meta) ----
  { id: "collector-5", name: "Sammler", description: "Schalte 5 Errungenschaften frei.", icon: "🏅", category: "Sammler", condition: { type: "achievements", amount: 5 } },
  { id: "collector-10", name: "Ehrenvoll", description: "Schalte 10 Errungenschaften frei.", icon: "🎖️", category: "Sammler", condition: { type: "achievements", amount: 10 } },
  { id: "collector-20", name: "Gefeiert", description: "Schalte 20 Errungenschaften frei.", icon: "🥇", category: "Sammler", condition: { type: "achievements", amount: 20 } },
  { id: "collector-30", name: "Verehrt", description: "Schalte 30 Errungenschaften frei.", icon: "💫", category: "Sammler", condition: { type: "achievements", amount: 30 } },
  { id: "collector-40", name: "Berühmt", description: "Schalte 40 Errungenschaften frei.", icon: "🌟", category: "Sammler", condition: { type: "achievements", amount: 40 } },
  { id: "collector-50", name: "Unsterblich", description: "Schalte 50 Errungenschaften frei.", icon: "🌠", category: "Sammler", condition: { type: "achievements", amount: 50 } },

  // ---- Abschluss (muss zuletzt stehen!) ----
  { id: "all-achievements", name: "Alles erreicht", description: "Schalte alle anderen Errungenschaften frei.", icon: "🏆", category: "Abschluss", condition: { type: "allAchievements" } },
];

/** Zielwert einer Errungenschaft (für Fortschrittsanzeigen). */
export function achievementTarget(achievement: AchievementDefinition): number {
  switch (achievement.condition.type) {
    case "allAchievements":
      return ACHIEVEMENTS.length - 1;
    case "devTools":
    case "elfinStaffCrafted":
      return 1;
    default:
      return achievement.condition.amount;
  }
}

/** Aktueller Fortschrittswert einer Errungenschaft. */
export function achievementProgress(
  state: GameState,
  achievement: AchievementDefinition,
): number {
  switch (achievement.condition.type) {
    case "monstersKilled":
      return state.stats.monstersKilled;
    case "bossesKilled":
      return state.stats.bossesKilled;
    case "maxZone":
      return state.maxZone;
    case "prestiges":
      return state.prestigeCount;
    case "artifactsFound":
      return state.stats.artifactsFound;
    case "raidsWon":
      return state.stats.raidsWon;
    case "cities":
      return state.cityIndex;
    case "playtimeSeconds":
      return state.stats.playtimeSeconds;
    case "achievements":
      return state.unlockedAchievements.length;
    case "adventurerLevels":
      return state.adventurers.reduce((sum, a) => sum + a.level, 0);
    case "heroesOwned":
      return state.heroes.filter((h) => h.owned).length;
    case "treeNodes":
      return Object.values(state.trees).reduce((sum, nodes) => sum + nodes.length, 0);
    case "expeditionsCompleted":
      return state.stats.expeditionsCompleted;
    case "fusions":
      return state.artifacts.reduce((sum, a) => sum + a.fusions, 0);
    case "lifetimeGold":
      return state.lifetimeGold;
    case "dreamDustEarned":
      return state.stats.dreamDustEarned ?? 0;
    case "dreamDust":
      return state.dreamDust;
    case "offlineUpgradeLevels":
      return Object.values(state.offlineUpgrades ?? {}).reduce((sum, level) => sum + level, 0);
    case "offlineSessions":
      return state.stats.offlineSessions ?? 0;
    case "elfinStaffCrafted":
      return state.artifacts.some((a) => a.id === "elfin-staff") ? 1 : 0;
    case "devTools":
      return state.devTools ? 1 : 0;
    case "allAchievements":
      return state.unlockedAchievements.filter((id) => id !== achievement.id).length;
  }
}

export function isAchievementUnlocked(
  state: GameState,
  achievement: AchievementDefinition,
): boolean {
  return achievementProgress(state, achievement) >= achievementTarget(achievement);
}

/** Dauerhafter Bonus: +1 % auf alle Werte je freigeschalteter Errungenschaft. */
export const ACHIEVEMENT_BONUS_PER_ACHIEVEMENT = 0.01;

export interface PlayerTitle {
  id: string;
  label: string;
  icon: string;
  /** Freischaltung ab so vielen Errungenschaften … */
  requiredAchievements?: number;
  /** … oder über diese spezielle Errungenschaft. */
  requiredAchievementId?: string;
  /** Nur auf dem Dev_Tests-Konto verfügbar. */
  devOnly?: boolean;
}

/** Profil-Titel – werden in der Hall of Fame gewählt und im Profil/Bestenliste gezeigt. */
export const PLAYER_TITLES: PlayerTitle[] = [
  { id: "newcomer", label: "Neuling", icon: "🌱", requiredAchievements: 1 },
  { id: "adventurer", label: "Abenteurer", icon: "🧭", requiredAchievements: 5 },
  { id: "veteran", label: "Veteran", icon: "🎖️", requiredAchievements: 20 },
  { id: "guild-hero", label: "Gildenheld", icon: "🛡️", requiredAchievements: 40 },
  { id: "boss-slayer", label: "Bossjäger", icon: "💀", requiredAchievementId: "boss-100" },
  { id: "legend", label: "Legende", icon: "👑", requiredAchievements: 65 },
  { id: "myth", label: "Mythos", icon: "🌟", requiredAchievements: 100 },
  { id: "icon", label: "Ikone", icon: "✨", requiredAchievements: 115 },
  { id: "perfectionist", label: "Perfektionist", icon: "🏆", requiredAchievementId: "all-achievements" },
  { id: "tester", label: "Tester", icon: "🧪", devOnly: true },
];

/** Alle Titel, die ein Spieler anhand seiner Errungenschaften verwenden darf. */
export function unlockedPlayerTitles(
  achievementCount: number,
  unlockedAchievementIds: string[],
  userKey?: string,
): PlayerTitle[] {
  return PLAYER_TITLES.filter((title) => {
    if (title.devOnly) return userKey === "dev_tests";
    return title.requiredAchievements != null
      ? achievementCount >= title.requiredAchievements
      : title.requiredAchievementId != null &&
          unlockedAchievementIds.includes(title.requiredAchievementId);
  });
}
