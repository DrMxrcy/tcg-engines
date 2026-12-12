import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
} from "../../../../testing";

/**
 * `put-into-inkwell` moves a chosen card from hand or discard to the owner's
 * inkwell, applying the inkwell restriction registry. Inkwell eligibility
 * plumbing is rich enough that a hermetic unit test duplicates most of the
 * simulator integration tests that already cover this variant.
 */
describe("put-into-inkwell", () => {
  it.todo(
    "unit: add put-into-inkwell coverage once inkwell eligibility rules are wrapped by the harness",
  );

  describe("cards put into the inkwell this turn", () => {
    const yourCharacter = createMockCharacter({
      id: "put-into-inkwell-from-play-character",
      name: "From Play Character",
      cost: 2,
    });
    const inkableCard = createMockCharacter({
      id: "put-into-inkwell-from-play-inkable",
      name: "Inkable Card",
      cost: 1,
      inkable: true,
    });
    const inkYourCharacter = createMockAction({
      id: "put-into-inkwell-from-play-action",
      name: "Ink Your Character",
      cost: 1,
      text: "Put chosen character of yours into your inkwell facedown and exerted.",
      abilities: [
        {
          id: "put-into-inkwell-from-play-action-1",
          type: "action",
          text: "Put chosen character of yours into your inkwell facedown and exerted.",
          effect: {
            type: "put-into-inkwell",
            source: "chosen-card-in-play",
            exerted: true,
            facedown: true,
            target: {
              selector: "chosen",
              count: 1,
              owner: "you",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        },
      ],
    });

    const getTurnMetadata = (testEngine: LorcanaMultiplayerTestEngine) =>
      (
        testEngine.getAuthoritativeState() as unknown as {
          G: {
            turnMetadata: {
              cardsPutIntoInkwellThisTurn: CardInstanceId[];
              inkedThisTurn: CardInstanceId[];
            };
          };
        }
      ).G.turnMetadata;

    it("counts a card put into the inkwell from play without using the ink action", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [inkYourCharacter, inkableCard],
        inkwell: inkYourCharacter.cost,
        play: [yourCharacter],
        deck: 2,
      });
      const characterId = testEngine.findCardInstanceId(yourCharacter, "play", "p1");

      expect(
        testEngine.asPlayerOne().playCard(inkYourCharacter, { targets: [characterId] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(characterId)).toBe("inkwell");

      const turnMetadata = getTurnMetadata(testEngine);
      expect(turnMetadata.cardsPutIntoInkwellThisTurn).toContain(characterId);
      // Rule 4.2.3.2: effect-driven inking does not use the once-per-turn ink action.
      expect(turnMetadata.inkedThisTurn).toHaveLength(0);
      expect(testEngine.asPlayerOne().ink(inkableCard)).toBeSuccessfulCommand();
      expect(getTurnMetadata(testEngine).cardsPutIntoInkwellThisTurn).toHaveLength(2);
    });
  });
});
