import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { mickeyMouseTrueFriend, minnieMouseAlwaysClassy } from "@tcg/lorcana-cards/cards/001";
import { animationsOf } from "./derived-animations";

describe("Pass Turn Draw Animation", () => {
  it("sends a turn-change overlay and derives a deck-to-hand draw animation for the next player", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: [mickeyMouseTrueFriend],
      },
      {
        deck: [minnieMouseAlwaysClassy],
      },
    );

    const { derived, sent } = animationsOf(testEngine, () =>
      testEngine.asLorcanaPlayerOne().passTurn(),
    );
    expect(sent.map((animation) => animation.kind)).toEqual(["lorcana.turnChange"]);

    const drawAnimation = derived.find(
      (animation) =>
        animation.kind === "lorcana.boardMove" &&
        (animation.payload as { variant?: string }).variant === "draw",
    );
    expect(drawAnimation).toBeDefined();
    expect(drawAnimation?.payload).toEqual(
      expect.objectContaining({
        actorSide: "playerTwo",
        sourceZoneId: "deck",
        destinationZoneId: "hand",
        phase: "consequence",
        playback: "serial",
        variant: "draw",
      }),
    );
  });
});
