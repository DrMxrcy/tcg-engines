import { describe, expect, it } from "bun:test";
import { brunoMadrigalUndetectedUncle } from "../../009/characters/000-bruno-madrigal-undetected-uncle";
import { brunoMadrigalUndetectedUncleD23 } from "./d23-004-bruno-madrigal-undetected-uncle";

// A promo reprint carries its base card's rules. Current text (Lorcast, base
// printing): checked 2026-12-04.
describe("Bruno Madrigal - Undetected Uncle (D23 promo) matches its base card", () => {
  it("has the base card's rules text", () => {
    expect(brunoMadrigalUndetectedUncleD23.text).toEqual(brunoMadrigalUndetectedUncle.text);
  });

  it("has the base card's abilities", () => {
    expect(brunoMadrigalUndetectedUncleD23.abilities).toEqual(
      brunoMadrigalUndetectedUncle.abilities,
    );
  });
});
