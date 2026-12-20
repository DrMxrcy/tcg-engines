import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { theQueenWickedAndVain } from "./056-the-queen-wicked-and-vain";
import { freeze } from "../actions/063-freeze";

const firstDeckCard = createMockCharacter({
  id: "the-queen-wicked-and-vain-top",
  name: "The Queen Test Draw",
  cost: 1,
});

const secondDeckCard = createMockCharacter({
  id: "the-queen-wicked-and-vain-second",
  name: "The Queen Second Card",
  cost: 2,
});

describe("The Queen - Wicked and Vain", () => {
  it("draws a card when you exert her ability", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [firstDeckCard, secondDeckCard],
      play: [{ card: theQueenWickedAndVain, isDrying: false }],
    });

    expect(testEngine.asPlayerOne().activateAbility(theQueenWickedAndVain)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardsInZone("hand", PLAYER_ONE).count).toBe(1);
    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(1);
  });
  it("ruling: The Queen exerted by Freeze does not draw from I Summon Thee", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [freeze],
        inkwell: freeze.cost,
        deck: 2,
      },
      {
        play: [{ card: theQueenWickedAndVain, isDrying: false }],
        hand: [],
        deck: 2,
      },
    );

    expect(
      testEngine.asPlayerOne().playCard(freeze, { targets: [theQueenWickedAndVain] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().isExerted(theQueenWickedAndVain)).toBe(true);
    expect(testEngine.asPlayerTwo().getBagCount()).toBe(0);
    expect(testEngine.asPlayerTwo().getZonesCardCount("player_two")).toEqual(
      expect.objectContaining({ hand: 0, deck: 2 }),
    );
  });
});
