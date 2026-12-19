import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { helpingHand } from "./164-helping-hand";

const quester = createMockCharacter({
  id: "helping-hand-quester",
  name: "Quester",
  cost: 3,
  strength: 3,
  willpower: 4,
});

const recipient = createMockCharacter({
  id: "helping-hand-recipient",
  name: "Recipient",
  cost: 2,
  strength: 1,
  willpower: 4,
});

describe("Helping Hand", () => {
  describe("Chosen character gains Support this turn. Draw a card.", () => {
    it("gives the chosen character Support this turn and draws a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [helpingHand],
          inkwell: helpingHand.cost,
          play: [{ card: quester, isDrying: false }, recipient],
          deck: 3,
        },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(helpingHand, { targets: [quester] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });

      // Support: whenever they quest, you may add their {S} to another chosen character's {S} this turn.
      expect(testEngine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(quester, {
          resolveOptional: true,
          targets: [recipient],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardStrength(recipient)).toBe(
        recipient.strength + quester.strength,
      );
    });

    it("Support ends at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [helpingHand],
          inkwell: helpingHand.cost,
          play: [{ card: quester, isDrying: false }, recipient],
          deck: 3,
        },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(helpingHand, { targets: [quester] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    });
  });
});
