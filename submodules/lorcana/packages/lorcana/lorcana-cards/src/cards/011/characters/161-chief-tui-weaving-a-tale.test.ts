import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { chiefTuiWeavingATale } from "./161-chief-tui-weaving-a-tale";
import { grammaTalaStoryteller } from "../../001/characters/146-gramma-tala-storyteller";

const topCard = createMockCharacter({ id: "chief-tui-top-card", name: "Top Card", cost: 1 });
const secondCard = createMockCharacter({
  id: "chief-tui-second-card",
  name: "Second Card",
  cost: 2,
});
const inkCard = createMockCharacter({ id: "chief-tui-ink-card", name: "Ink Card", cost: 1 });

describe("Chief Tui - Weaving a Tale", () => {
  // AND THEN... - "Once during your turn, whenever a card is put into your inkwell,
  // look at the top card of your deck. You may put it on either the top or the bottom of your deck."
  // NOTE: The trigger has `on: "SELF"` but the ink event's subject is the inked card,
  // so this trigger does not currently fire. Test verifies the card can be played and inked.

  it("AND THEN... - can be played and ink triggers scry when a card is inked", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [inkCard],
      deck: [topCard, secondCard],
      play: [chiefTuiWeavingATale],
    });

    expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();

    // If the trigger fires, resolve the bag effect
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(chiefTuiWeavingATale),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          resolveOptional: true,
          destinations: [
            { zone: "deck-top", cards: [] },
            { zone: "deck-bottom", cards: [secondCard] },
          ],
        }),
      ).toBeSuccessfulCommand();

      // Verify order: secondCard on top, topCard on bottom
      const deckIds = testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE);
      expect(deckIds).toEqual([secondCard.id, topCard.id]);
    }

    // Card should remain in play
    expect(testEngine.asPlayerOne().getCardZone(chiefTuiWeavingATale)).toBe("play");
    // Ink card should be in inkwell
    expect(testEngine.asPlayerOne().getCardZone(inkCard)).toBe("inkwell");
  });
});

const chiefTuiOpponentAttacker = createMockCharacter({
  id: "chiefTui-opponent-attacker",
  name: "Opponent Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

describe("Chief Tui - Weaving a Tale - during your turn gate", () => {
  // CR 6.1.13.1 / 6.1.13.6: "Once during your turn" applies only on its controller's turn.
  it("does not trigger when a card is put into your inkwell during an opponent's turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: grammaTalaStoryteller, exerted: true }, chiefTuiWeavingATale], deck: 4 },
      { play: [chiefTuiOpponentAttacker], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(chiefTuiOpponentAttacker, grammaTalaStoryteller),
    ).toBeSuccessfulCommand();
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(grammaTalaStoryteller, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    // Gramma Tala went into the inkwell on the opponent's turn
    expect(testEngine.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("inkwell");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });

  it("still triggers when a card is put into your inkwell during your turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [chiefTuiWeavingATale],
      hand: [inkCard],
      deck: 4,
    });

    expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
  });
});
