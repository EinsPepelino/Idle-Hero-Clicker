export type TutorialTrigger =
  | { type: "start" }
  | { type: "boss" }
  | { type: "artifact" }
  | { type: "prestige" }
  | { type: "expedition" };

export interface TutorialDefinition {
  id: string;
  title: string;
  text: string;
  trigger: TutorialTrigger;
}

/**
 * Einmalige Tutorials (erscheinen nur beim ersten Mal).
 * Datengetrieben, damit sie später auch im Guidebook gelistet werden können.
 */
export const TUTORIALS: TutorialDefinition[] = [
  {
    id: "welcome",
    title: "Willkommen, Reisender!",
    text: "Klicke auf Monster, um Gold zu verdienen. Im Stadt-Zentrum links kaufst du dir Abenteurer, die ab dann automatisch mitkämpfen.",
    trigger: { type: "start" },
  },
  {
    id: "first-boss",
    title: "Ein Boss erscheint!",
    text: "Bosse haben deutlich mehr HP und ein Zeitlimit. Schaffst du sie nicht rechtzeitig, geht es eine Zone zurück – außer du hast Boss-Retry in den Einstellungen aktiv.",
    trigger: { type: "boss" },
  },
  {
    id: "first-artifact",
    title: "Dein erstes Artefakt!",
    text: "Artefakte findest du im Artefakte-Menü. Du kannst sie ausrüsten, Kopien verschmelzen und mit Sternensplittern neue ziehen.",
    trigger: { type: "artifact" },
  },
  {
    id: "first-prestige",
    title: "Die erste Wiedergeburt!",
    text: "Du kannst jetzt zum ersten Mal wiedergeboren werden. Das gibt Mana für den Mana-Tree – dauerhafte Verstärkungen, die den nächsten Run schneller machen.",
    trigger: { type: "prestige" },
  },
  {
    id: "first-expedition",
    title: "Expedition gestartet!",
    text: "Expeditionen laufen in Echtzeit weiter – auch während du nicht spielst. Hol die Belohnung in der Gilde ab, sobald sie fertig sind.",
    trigger: { type: "expedition" },
  },
];
