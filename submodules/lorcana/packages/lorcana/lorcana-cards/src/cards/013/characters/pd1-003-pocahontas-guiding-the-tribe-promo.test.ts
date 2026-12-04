import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { pocahontasGuidingTheTribe } from "./012-pocahontas-guiding-the-tribe";
import { pocahontasGuidingTheTribePD1Promo } from "./pd1-003-pocahontas-guiding-the-tribe-promo";

const freeCharacter = createMockCharacter({
  id: "pocahontas-guiding-the-tribe-free-character",
  name: "Free Character",
  cost: 1,
});

describe("Pocahontas - Guiding the Tribe Promo", () => {
  it("may play a cost 1 character for free when played", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [pocahontasGuidingTheTribePD1Promo, freeCharacter],
      inkwell: pocahontasGuidingTheTribePD1Promo.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(pocahontasGuidingTheTribePD1Promo),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(pocahontasGuidingTheTribePD1Promo, {
        resolveOptional: true,
        targets: [freeCharacter],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(freeCharacter)).toBe("play");
  });
});

// Printed: "you may play a character with cost 1 for free." The promo must
// behave exactly like its base card (013/012): cost 1 only.
describe("Pocahontas - Guiding the Tribe: promo and base offer only cost 1", () => {
  for (const [label, card] of [
    ["PD1 promo", pocahontasGuidingTheTribePD1Promo],
    ["base 013/012", pocahontasGuidingTheTribe],
  ] as const) {
    for (const cost of [0, 1, 2]) {
      it(`${label}: a cost ${cost} character ${cost === 1 ? "is" : "is not"} played for free`, () => {
        const candidate = createMockCharacter({
          id: `pocahontas-candidate-cost-${cost}`,
          name: `Candidate Cost ${cost}`,
          cost,
        });
        const game = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [card, candidate],
          inkwell: card.cost,
          deck: 3,
        });

        expect(game.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
        if (game.asPlayerOne().getBagCount() > 0) {
          game.asPlayerOne().resolvePendingByCard(card, {
            resolveOptional: true,
            targets: [candidate],
          });
        }

        expect(game.asPlayerOne().getCardZone(candidate)).toBe(cost === 1 ? "play" : "hand");
      });
    }
  }
});
