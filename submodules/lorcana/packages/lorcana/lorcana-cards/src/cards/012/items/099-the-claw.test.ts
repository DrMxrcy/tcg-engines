import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { theClaw } from "./099-the-claw";

const sacrifice = createMockCharacter({ id: "the-claw-sacrifice", name: "Sacrifice", cost: 1 });
const opposing = createMockCharacter({ id: "the-claw-opposing", name: "Opposing", cost: 5 });

describe("The Claw", () => {
  describe("THE CLAW CHOOSES - {E}, 2 {I}, Banish one of your characters — Return chosen opposing character to their player's hand.", () => {
    it("banishes one of your characters and returns the chosen opposing character to its player's hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theClaw, sacrifice], inkwell: 2, deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theClaw, {
          costs: {
            banishCharacters: [testEngine.findCardInstanceId(sacrifice, "play", PLAYER_ONE)],
          },
          targets: [opposing],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(sacrifice)).toBe("discard");
      expect(testEngine.asPlayerTwo().getCardZone(opposing)).toBe("hand");
      expect(testEngine.asPlayerOne().isExerted(theClaw)).toBe(true);
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });

    it("cannot be activated without a character of yours to banish", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theClaw], inkwell: 2, deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theClaw, { targets: [opposing] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposing)).toBe("play");
    });

    it("cannot be activated without 2 ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theClaw, sacrifice], inkwell: 1, deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theClaw, {
          costs: {
            banishCharacters: [testEngine.findCardInstanceId(sacrifice, "play", PLAYER_ONE)],
          },
          targets: [opposing],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(sacrifice)).toBe("play");
      expect(testEngine.asPlayerTwo().getCardZone(opposing)).toBe("play");
    });
  });
});
