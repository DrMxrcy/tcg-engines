import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { freeze } from "./063-freeze";
import { moanaOfMotunui } from "../characters/014-moana-of-motunui";
import { theQueenWickedAndVain } from "../characters/056-the-queen-wicked-and-vain";

describe("Freeze", () => {
  it("exerts chosen opposing character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [freeze],
        inkwell: freeze.cost,
      },
      {
        play: [moanaOfMotunui],
      },
    );

    expect(testEngine.asPlayerTwo().isExerted(moanaOfMotunui)).toBeFalsy();

    testEngine.asPlayerOne().playCard(freeze, {
      targets: [moanaOfMotunui],
    });

    expect(testEngine.asPlayerOne().getCardZone(freeze)).toEqual("discard");
    expect(testEngine.asPlayerTwo().isExerted(moanaOfMotunui)).toBe(true);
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
