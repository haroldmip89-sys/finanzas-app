import { describe, expect, it } from "vitest";

import { describeWeekChange, formatPercent, signedPen } from "./weekly-text";

const plain = (text: string) => text.replace(/ /g, " ");

describe("describeWeekChange", () => {
  it("says it calmly when you spent less or more", () => {
    expect(plain(describeWeekChange(-12000, 30000, 18000))).toBe("Gastaste S/ 120.00 menos que la semana anterior.");
    expect(plain(describeWeekChange(4000, 10000, 14000))).toBe("Gastaste S/ 40.00 más que la semana anterior.");
  });

  it("says it when the spending is the same or there is none", () => {
    expect(describeWeekChange(0, 5000, 5000)).toBe("Gastaste lo mismo que la semana anterior.");
    expect(describeWeekChange(0, 0, 0)).toBe("Sin gastos esta semana ni en la anterior.");
  });

  it("does not use alarming or blaming words", () => {
    const text = [describeWeekChange(-1, 2, 1), describeWeekChange(1, 1, 2)].join(" ");

    expect(text).not.toMatch(/exced|mal|culp|cuidado|alerta|peligro/i);
  });
});

describe("formatPercent", () => {
  it("shows the sign and a dash when undefined", () => {
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(0)).toBe("0 %");
    expect(formatPercent(-12)).toBe("−12 %");
    expect(formatPercent(8)).toBe("+8 %");
  });
});

describe("signedPen", () => {
  it("writes a minus sign for negative amounts", () => {
    expect(plain(signedPen(-15000))).toBe("−S/ 150.00");
    expect(plain(signedPen(15000))).toBe("S/ 150.00");
  });
});
