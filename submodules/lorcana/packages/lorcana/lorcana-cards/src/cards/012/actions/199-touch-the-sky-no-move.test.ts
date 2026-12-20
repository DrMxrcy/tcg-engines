import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { touchTheSky } from "./199-touch-the-sky";

// Handoff 3 item 1. "Move a character of yours to a location for free. Then, draw
// cards equal to that location's {L}." This is not a sequential effect (CR 6.1.5:
// no "[A] to [B]" / "If you do"), so the draw is resolved even when the move can't
// be done (CR 1.2.3, CR 1.7.7). With no location chosen, "that location's {L}" is 0.
const mover = createMockCharacter({
  id: "tts-no-move-character",
  name: "Mover",
  cost: 2,
  strength: 2,
  willpower: 3,
});

describe("Touch the Sky - no location in play", () => {
  it("resolves without a move and draws 0 cards when you have a character but no location", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [touchTheSky],
        inkwell: touchTheSky.cost,
        play: [mover],
        deck: 5,
      },
      { deck: 5 },
    );

    expect(testEngine.asPlayerOne().playCard(touchTheSky)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(touchTheSky)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(mover)).toBe("play");
    expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(5);
  });

  it("resolves and draws 0 cards with no character and no location in play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [touchTheSky],
        inkwell: touchTheSky.cost,
        deck: 5,
      },
      { deck: 5 },
    );

    expect(testEngine.asPlayerOne().playCard(touchTheSky)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(testEngine.asPlayerOne().getCardZone(touchTheSky)).toBe("discard");
    expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(5);
  });
});
