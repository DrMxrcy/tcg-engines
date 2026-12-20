import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { youCameBack } from "../../006/actions/097-you-came-back";
import { broadwaySturdyAndStrong } from "./190-broadway-sturdy-and-strong";

// Handoff 3 item 8. STONE BY DAY: "If you have 3 or more cards in your hand, this
// character can't ready." It stops the Ready-step ready (CR 3.2.1.1) and ready
// effects alike, including after Broadway entered play exerted through Bodyguard
// (CR 8.3.2).
const handCard = createMockCharacter({ id: "broadway-sbd-hand-card", name: "Hand Card", cost: 9 });

describe("Broadway - Sturdy and Strong - STONE BY DAY", () => {
  it("entered exerted via Bodyguard, stays exerted in your Ready step with 3 cards in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [broadwaySturdyAndStrong, handCard, handCard, handCard],
        inkwell: broadwaySturdyAndStrong.cost,
        deck: 5,
      },
      { deck: 5 },
    );

    expect(
      g.asPlayerOne().playCard(broadwaySturdyAndStrong, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(broadwaySturdyAndStrong)).toBe(true);

    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asPlayerOne().isExerted(broadwaySturdyAndStrong)).toBe(true);
  });

  it("entered exerted via Bodyguard, readies in your Ready step with 1 card in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [broadwaySturdyAndStrong, handCard],
        inkwell: broadwaySturdyAndStrong.cost,
        deck: 5,
      },
      { deck: 5 },
    );

    expect(
      g.asPlayerOne().playCard(broadwaySturdyAndStrong, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asPlayerOne().isExerted(broadwaySturdyAndStrong)).toBe(false);
  });

  it("a ready effect (You Came Back) can't ready it with 3 cards in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [youCameBack, handCard, handCard, handCard],
        inkwell: youCameBack.cost,
        play: [{ card: broadwaySturdyAndStrong, exerted: true, isDrying: false }],
        deck: 5,
      },
      { deck: 5 },
    );

    expect(
      g.asPlayerOne().playCard(youCameBack, { targets: [broadwaySturdyAndStrong] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(broadwaySturdyAndStrong)).toBe(true);
  });

  it("a ready effect (You Came Back) readies it with 2 cards in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [youCameBack, handCard, handCard],
        inkwell: youCameBack.cost,
        play: [{ card: broadwaySturdyAndStrong, exerted: true, isDrying: false }],
        deck: 5,
      },
      { deck: 5 },
    );

    expect(
      g.asPlayerOne().playCard(youCameBack, { targets: [broadwaySturdyAndStrong] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(broadwaySturdyAndStrong)).toBe(false);
  });
});
