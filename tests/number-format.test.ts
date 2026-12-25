import { afterEach, describe, expect, it } from "vitest";

import { formatNumber, setNumberFormat } from "../src/core/format";

describe("Zahlenformat", () => {
  afterEach(() => setNumberFormat("suffix"));

  it("nutzt Suffixe bis Sextillion", () => {
    expect(formatNumber(1234)).toBe("1.23K");
    expect(formatNumber(1.5e6)).toBe("1.50M");
    expect(formatNumber(2e12)).toBe("2.00T");
    expect(formatNumber(3e15)).toBe("3.00Qa");
    expect(formatNumber(4e18)).toBe("4.00Qi");
    expect(formatNumber(5e21)).toBe("5.00Sx");
  });

  it("springt bei Rundung auf 1000 eine Stufe höher", () => {
    expect(formatNumber(999999)).toBe("1.00M");
  });

  it("kann wissenschaftlich formatieren", () => {
    setNumberFormat("scientific");
    expect(formatNumber(5e11)).toBe("5.00e11");
  });

  it("kann klassisch bis B formatieren", () => {
    setNumberFormat("plain");
    expect(formatNumber(5e11)).toBe("500.00B");
  });

  it("formatiert kleine Werte in allen Formaten gleich", () => {
    for (const format of ["suffix", "scientific", "plain"] as const) {
      setNumberFormat(format);
      expect(formatNumber(7.5)).toBe("7.5");
      expect(formatNumber(42)).toBe("42");
    }
  });
});
