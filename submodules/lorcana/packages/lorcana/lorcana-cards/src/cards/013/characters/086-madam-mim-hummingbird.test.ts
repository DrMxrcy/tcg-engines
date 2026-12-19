import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { madamMimHummingbird } from "./086-madam-mim-hummingbird";

const nonInkable = createMockCharacter({
  id: "madam-mim-hummingbird-non-inkable",
  name: "Non Inkable",
  cost: 3,
});
Object.assign(nonInkable, { inkable: false });

describe("Madam Mim - Hummingbird", () => {
  describe("JUST HOW I LIKE IT - All cards in your hand count as having {I}.", () => {
    it("lets you put a card without {I} from your hand into your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [nonInkable],
        play: [madamMimHummingbird],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().ink(nonInkable)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(nonInkable)).toBe("inkwell");
    });

    it("does not apply without Madam Mim in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [nonInkable],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().ink(nonInkable)).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(nonInkable)).toBe("hand");
    });

    it("does not affect the opponent's hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [madamMimHummingbird], deck: 2 },
        { hand: [nonInkable], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().ink(nonInkable)).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(nonInkable)).toBe("hand");
    });
  });
});
