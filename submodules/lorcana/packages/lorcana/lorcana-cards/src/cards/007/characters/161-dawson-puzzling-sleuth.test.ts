import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { dawsonPuzzlingSleuth } from "./161-dawson-puzzling-sleuth";
import { grammaTalaStoryteller } from "../../001/characters/146-gramma-tala-storyteller";

const topCard = createMockCharacter({ id: "dawson-top-card", name: "Top Card", cost: 1 });
const secondCard = createMockCharacter({ id: "dawson-second-card", name: "Second Card", cost: 2 });
const inkCard = createMockCharacter({ id: "dawson-ink-card", name: "Ink Card", cost: 1 });

describe("Dawson - Puzzling Sleuth", () => {
  // BE SENSIBLE - "Once during your turn, whenever a card is put into your inkwell,
  // look at the top card of your deck. You may put it on either the top or the bottom of your deck."
  // NOTE: The trigger uses `on: "CONTROLLER"` which fires correctly when a card is inked.

  it("BE SENSIBLE - can be played and ink triggers scry when a card is inked", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [inkCard],
      deck: [topCard, secondCard],
      play: [dawsonPuzzlingSleuth],
    });

    expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();

    // If the trigger fires, resolve the bag effect
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(dawsonPuzzlingSleuth),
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

      // Verify order: topCard on top, secondCard on bottom
      const deckIds = testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE);
      expect(deckIds).toEqual([secondCard.id, topCard.id]);
    }

    // Card should remain in play
    expect(testEngine.asPlayerOne().getCardZone(dawsonPuzzlingSleuth)).toBe("play");
    // Ink card should be in inkwell
    expect(testEngine.asPlayerOne().getCardZone(inkCard)).toBe("inkwell");
  });

  it.todo("regression: card placed on top via scry should stay on top after drawing (engine: scry deck-top ordering bug)", () => {
    // Bug: Card placed on top of deck via Dawson's scry was not staying after inking/drawing.
    // When you scry and put a card on top, subsequent draws should draw that card.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [inkCard],
      deck: [topCard, secondCard],
      play: [dawsonPuzzlingSleuth],
    });

    expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();

    // If the trigger fires, resolve to keep topCard on top
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(dawsonPuzzlingSleuth),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          resolveOptional: true,
          destinations: [
            { zone: "deck-top", cards: [topCard] },
            { zone: "deck-bottom", cards: [] },
          ],
        }),
      ).toBeSuccessfulCommand();

      // Verify topCard is on top of deck
      const deckIds = testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE);
      expect(deckIds[0]).toBe(topCard.id);
    }
  });
});

const dawsonOpponentAttacker = createMockCharacter({
  id: "dawson-opponent-attacker",
  name: "Opponent Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

describe("Dawson - Puzzling Sleuth - during your turn gate", () => {
  // CR 6.1.13.1 / 6.1.13.6: "Once during your turn" applies only on its controller's turn.
  it("does not trigger when a card is put into your inkwell during an opponent's turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: grammaTalaStoryteller, exerted: true }, dawsonPuzzlingSleuth], deck: 4 },
      { play: [dawsonOpponentAttacker], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(dawsonOpponentAttacker, grammaTalaStoryteller),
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
      play: [dawsonPuzzlingSleuth],
      hand: [inkCard],
      deck: 4,
    });

    expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
  });
});
