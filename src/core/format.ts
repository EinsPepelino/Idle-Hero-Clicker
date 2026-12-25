export type NumberFormat = "suffix" | "scientific" | "plain";

/** Kurz-Suffixe im Short-Scale-System (K … Vg). */
const SUFFIXES = [
  "", // 1
  "K", // Tausend
  "M", // Million
  "B", // Milliarde
  "T", // Billion
  "Qa", // Billiarde
  "Qi", // Trillion
  "Sx", // Trilliarde
  "Sp", // Quadrillion
  "Oc", // Quadrilliarde
  "No", // Quintillion
  "Dc", // Quintilliarde
  "Ud", // Sextillion
  "Dd", // Sextilliarde
  "Td", // Septillion
  "Qad", // Septilliarde
  "Qid", // Oktillion
  "Sxd", // Oktilliarde
  "Spd", // Nonillion
  "Ocd", // Nonilliarde
  "Nod", // Dezillion
  "Vg", // Dezilliarde
];

let currentFormat: NumberFormat = "suffix";

/** Deutsche Namen zu den Suffixen (Index = 10^(3×Index)). */
const SUFFIX_NAMES = [
  "Eins",
  "Tausend",
  "Million",
  "Milliarde",
  "Billion",
  "Billiarde",
  "Trillion",
  "Trilliarde",
  "Quadrillion",
  "Quadrilliarde",
  "Quintillion",
  "Quintilliarde",
  "Sextillion",
  "Sextilliarde",
  "Septillion",
  "Septilliarde",
  "Oktillion",
  "Oktilliarde",
  "Nonillion",
  "Nonilliarde",
  "Dezillion",
  "Dezilliarde",
];

export interface NumberAffix {
  suffix: string;
  name: string;
  exponent: number;
}

/** Alle Zahlen-Suffixe von klein nach groß (fürs Guidebook). */
export const NUMBER_AFFIXES: NumberAffix[] = SUFFIXES.map((suffix, index) => ({
  suffix,
  name: SUFFIX_NAMES[index] ?? "",
  exponent: index * 3,
}));

export function setNumberFormat(format: NumberFormat): void {
  currentFormat = format;
}

export function getNumberFormat(): NumberFormat {
  return currentFormat;
}

/** Kompakte Anzeige großer Zahlen im gewählten Format. */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return value > 0 ? "∞" : value < 0 ? "-∞" : "NaN";
  }

  const magnitude = Math.abs(value);

  if (currentFormat === "scientific" && magnitude >= 1e6) {
    return value.toExponential(2).replace("+", "");
  }

  if (currentFormat === "plain") {
    if (magnitude >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (magnitude >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (magnitude >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
    return magnitude < 10 ? value.toFixed(1) : Math.floor(value).toString();
  }

  // Suffix-Modus
  if (magnitude >= 1e3) {
    const tier = Math.floor(Math.log10(magnitude) / 3);

    if (tier < SUFFIXES.length) {
      const scaled = value / Math.pow(10, tier * 3);
      // Rundung kann 1000.00 erreichen → eine Stufe höher springen
      if (Math.abs(scaled) >= 999.995 && tier + 1 < SUFFIXES.length) {
        return `${(scaled / 1000).toFixed(2)}${SUFFIXES[tier + 1]}`;
      }
      return `${scaled.toFixed(2)}${SUFFIXES[tier]}`;
    }

    return value.toExponential(2).replace("+", "");
  }

  return magnitude < 10 ? value.toFixed(1) : Math.floor(value).toString();
}
