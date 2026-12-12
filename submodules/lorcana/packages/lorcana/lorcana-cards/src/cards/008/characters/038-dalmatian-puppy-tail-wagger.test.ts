import { describe, expect, it } from "bun:test";
import { type CardFormatData, LORCANA_FORMATS, validateDeckForFormat } from "@tcg/lorcana-types";
import { dalmatianPuppyTailWagger } from "./038-dalmatian-puppy-tail-wagger";

const tailWaggerFormatData: CardFormatData = {
  canonicalId: dalmatianPuppyTailWagger.canonicalId,
  fullName: "Dalmatian Puppy - Tail Wagger",
  sets: ["ROJ"],
  inkTypes: dalmatianPuppyTailWagger.inkType,
  cardType: dalmatianPuppyTailWagger.cardType,
  cardCopyLimit: dalmatianPuppyTailWagger.cardCopyLimit,
};

const quantityRuleFor = (quantity: number) =>
  validateDeckForFormat(
    [{ cardId: tailWaggerFormatData.canonicalId, quantity }],
    () => tailWaggerFormatData,
    LORCANA_FORMATS.infinity,
  ).rules.find((rule) => rule.kind === "CARD_QUANTITY");

describe("Dalmatian Puppy - Tail Wagger", () => {
  it("allows up to 99 copies in your deck", () => {
    expect(dalmatianPuppyTailWagger.cardCopyLimit).toBe(99);
  });

  it("WHERE DID THEY ALL COME FROM? lets deck validation accept 99 copies and reject 100", () => {
    expect(quantityRuleFor(99)?.passed).toBe(true);
    expect(quantityRuleFor(100)?.passed).toBe(false);
  });
});
