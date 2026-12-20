import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "@tcg/lorcana-engine";
import { LorcanaMultiplayerTestEngine, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { magicBroomBucketBrigade, moanaOfMotunui, teKTheBurningOne } from "../characters";
import { dinglehopper } from "../items";
import { aWholeNewWorld } from "./195-a-whole-new-world";

describe("A Whole New World", () => {
  it("makes each player discard their hand and draw 7 cards", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [dinglehopper, aWholeNewWorld],
        inkwell: aWholeNewWorld.cost,
        deck: 7,
      },
      {
        hand: [magicBroomBucketBrigade, teKTheBurningOne, moanaOfMotunui],
        deck: 7,
      },
    );

    const playResult = testEngine.asPlayerOne().playCard(aWholeNewWorld);

    expect(playResult).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 7, discard: 2, deck: 0 }),
    );
    expect(testEngine.asPlayerTwo().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 7, discard: 3, deck: 0 }),
    );
  });

  it("still draws 7 for players with empty hands", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [aWholeNewWorld],
        inkwell: aWholeNewWorld.cost,
        deck: 7,
      },
      {
        hand: [],
        deck: 7,
      },
    );

    const playResult = testEngine.asPlayerOne().playCard(aWholeNewWorld);

    expect(playResult).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 7, discard: 1, deck: 0 }),
    );
    expect(testEngine.asPlayerTwo().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 7, discard: 0, deck: 0 }),
    );
  });
  it("ruling: when every player has fewer than 7 cards in deck, the active player loses", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [aWholeNewWorld],
        inkwell: aWholeNewWorld.cost,
        deck: 3,
      },
      {
        deck: 3,
      },
    );

    expect(testEngine.asPlayerOne().playCard(aWholeNewWorld)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 3, deck: 0 }),
    );
    expect(testEngine.asPlayerTwo().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 3, deck: 0 }),
    );

    // The active player's turn ends first with an empty deck (CR 1.8.1.2).
    testEngine.asPlayerOne().passTurn();
    expect(testEngine.getAuthoritativeState().ctx.status).toMatchObject({
      gameEnded: true,
      winner: PLAYER_TWO,
    });
  });
});
