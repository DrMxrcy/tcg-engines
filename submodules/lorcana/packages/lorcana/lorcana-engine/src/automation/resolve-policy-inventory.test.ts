import { describe, expect, it } from "bun:test";

import { evaluateOptionalResolutionPolicy } from "./resolve-policy-inventory.js";

describe("evaluateOptionalResolutionPolicy", () => {
  it("does not match a policy when required ability metadata is missing", () => {
    expect(
      evaluateOptionalResolutionPolicy({
        actorHandCardIds: [],
        actorHandSize: 5,
        actorUninkableHandCount: 0,
        allActorHandCardsUninkable: false,
        sourceDefinitionId: "qUy",
      }),
    ).toBeUndefined();
  });

  it("matches a policy when the required ability name is present", () => {
    expect(
      evaluateOptionalResolutionPolicy({
        abilityName: "DRASTIC MEASURES",
        actorHandCardIds: [],
        actorHandSize: 5,
        actorUninkableHandCount: 0,
        allActorHandCardsUninkable: false,
        sourceDefinitionId: "qUy",
      }),
    ).toEqual({
      accept: false,
      id: "doc-bold-knight:drastic-measures",
      reason: "keep-larger-inkable-hand",
    });
  });

  it("accepts Hades - Dark Usurper's reveal only with 5 differently named Titans", () => {
    const titan = (name: string) => ({
      cardType: "character",
      classifications: ["Storyborn", "Titan"],
      name,
    });
    const base = {
      abilityName: "ABOVE THE RULES",
      actorHandCardIds: [],
      actorHandSize: 0,
      actorUninkableHandCount: 0,
      allActorHandCardsUninkable: true,
      sourceDefinitionId: "hDu",
    };
    const four = ["Pyros", "Hydros", "Lythos", "Stratos"].map(titan);

    expect(evaluateOptionalResolutionPolicy({ ...base, actorInkwellCards: four })).toEqual({
      accept: false,
      id: "hades-dark-usurper:above-the-rules",
      reason: "fewer-than-five-titan-names",
    });
    expect(
      evaluateOptionalResolutionPolicy({
        ...base,
        actorInkwellCards: [...four, titan("Pyros")],
      })?.accept,
    ).toBe(false);
    expect(
      evaluateOptionalResolutionPolicy({ ...base, actorInkwellCards: [...four, titan("Arges")] }),
    ).toEqual({
      accept: true,
      id: "hades-dark-usurper:above-the-rules",
      reason: "five-titan-names-wins",
    });
  });

  it("counts Hades - Dark Usurper's Titan names with every name a card has", () => {
    const titan = (names: string[]) => ({
      cardType: "character",
      classifications: ["Storyborn", "Titan"],
      name: names[0],
      names,
    });
    const metadata = {
      abilityName: "ABOVE THE RULES",
      actorHandCardIds: [],
      actorHandSize: 0,
      actorUninkableHandCount: 0,
      allActorHandCardsUninkable: true,
      sourceDefinitionId: "hDu",
    };
    const four = [["Pyros"], ["Hydros"], ["Lythos"], ["Stratos"]].map(titan);

    // A fifth card that is also named Pyros does not add a different name.
    expect(
      evaluateOptionalResolutionPolicy({
        ...metadata,
        actorInkwellCards: [...four, titan(["Arges & Pyros", "Arges", "Pyros"])],
      })?.accept,
    ).toBe(false);
    expect(
      evaluateOptionalResolutionPolicy({
        ...metadata,
        actorInkwellCards: [...four, titan(["Arges"])],
      })?.accept,
    ).toBe(true);
  });
});
