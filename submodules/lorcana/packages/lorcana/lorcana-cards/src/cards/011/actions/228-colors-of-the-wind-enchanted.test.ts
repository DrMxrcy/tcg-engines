import { describe, expect, it } from "bun:test";
import { colorsOfTheWindEnchanted } from "./228-colors-of-the-wind-enchanted";

describe("card text (plan 135)", () => {
  it("matches the official English wording", () => {
    const printed = JSON.stringify({
      text: colorsOfTheWindEnchanted.text,
      abilities: colorsOfTheWindEnchanted.abilities,
      en: colorsOfTheWindEnchanted.i18n?.en,
    });
    expect(printed).toContain("different ink symbol on cards revealed");
    expect(printed).not.toContain("ink type of cards");
  });
});
