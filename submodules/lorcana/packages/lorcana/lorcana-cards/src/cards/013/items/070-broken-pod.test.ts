import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { brokenPod } from "./070-broken-pod";

const opponentDiscarded = createMockCharacter({
  id: "broken-pod-opponent-discarded",
  name: "Opponent Discarded",
  cost: 2,
});
const ownDiscarded = createMockCharacter({
  id: "broken-pod-own-discarded",
  name: "Own Discarded",
  cost: 2,
});
const ownDeckTop = createMockCharacter({
  id: "broken-pod-own-deck-top",
  name: "Own Deck Top",
  cost: 1,
});

describe("Broken Pod", () => {
  describe("RENEWAL PROCESS - {E}, 1 {I} - Put a card from chosen player's discard on the bottom of their deck.", () => {
    it("puts a card from the opponent's discard on the bottom of their deck", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [brokenPod], inkwell: 1, deck: 2 },
        { discard: [opponentDiscarded], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(brokenPod, {
          ability: "RENEWAL PROCESS",
          targets: [opponentDiscarded],
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().isExerted(brokenPod)).toBe(true);
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
      expect(testEngine.asPlayerTwo().getCardZone(opponentDiscarded)).toBe("deck");
      expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ deck: 3, discard: 0 });
    });

    it("puts a card from your own discard on the bottom of your deck", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [brokenPod], inkwell: 1, discard: [ownDiscarded], deck: [ownDeckTop] },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(brokenPod, {
          ability: "RENEWAL PROCESS",
          targets: [ownDiscarded],
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardZone(ownDiscarded)).toBe("deck");
      // It went to the bottom: your next draw is still the old top card.
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(ownDeckTop)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(ownDiscarded)).toBe("deck");
    });

    it("cannot be activated without 1 ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [brokenPod], inkwell: 0, deck: 2 },
        { discard: [opponentDiscarded], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(brokenPod, {
          ability: "RENEWAL PROCESS",
          targets: [opponentDiscarded],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opponentDiscarded)).toBe("discard");
    });
  });
});
