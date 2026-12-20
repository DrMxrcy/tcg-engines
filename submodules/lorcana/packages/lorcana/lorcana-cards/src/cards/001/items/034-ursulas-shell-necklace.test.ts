import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { oneJumpAhead } from "../actions/164-one-jump-ahead";
import { ursulasShellNecklace } from "./034-ursulas-shell-necklace";
import { beOurGuest } from "../actions/025-be-our-guest";
const necklaceSinger = createMockCharacter({
  id: "ursulas-shell-necklace-singer",
  name: "Necklace Singer",
  cost: 5,
});

const inkedCard = createMockCharacter({
  id: "ursulas-shell-necklace-inked",
  name: "Inked Card",
  cost: 1,
});

const drawnCard = createMockCharacter({
  id: "ursulas-shell-necklace-drawn",
  name: "Drawn Card",
  cost: 1,
});

describe("Ursula's Shell Necklace (Set 1)", () => {
  it("lets you pay 1 ink after you play a song to draw a card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [oneJumpAhead],
      inkwell: oneJumpAhead.cost + 1,
      play: [ursulasShellNecklace],
      // Deck fixtures list cards bottom-first: the song inks the top card, then the draw takes the next one.
      deck: [drawnCard, inkedCard],
    });

    expect(testEngine.asPlayerOne().playCard(oneJumpAhead)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(ursulasShellNecklace),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(inkedCard)).toBe("inkwell");
    expect(testEngine.asPlayerOne().getCardZone(drawnCard)).toBe("hand");
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 1, deck: 0 }),
    );
  });

  it("does not draw if you cannot pay the extra ink", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [oneJumpAhead],
      inkwell: oneJumpAhead.cost,
      play: [ursulasShellNecklace],
      // Deck fixtures list cards bottom-first: the song inks the top card, then the draw takes the next one.
      deck: [drawnCard, inkedCard],
    });

    expect(testEngine.asPlayerOne().playCard(oneJumpAhead)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getPendingEffects()).toEqual([]);

    expect(testEngine.asPlayerOne().getCardZone(inkedCard)).toBe("inkwell");
    expect(testEngine.asPlayerOne().getCardZone(drawnCard)).toBe("deck");
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 0, deck: 1 }),
    );
  });
  it("ruling: the 1 ink for Now, Sing! is paid separately, not from a singer's extra cost", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [beOurGuest],
      inkwell: 0,
      play: [ursulasShellNecklace, { card: necklaceSinger, isDrying: false }],
      deck: [drawnCard, inkedCard],
    });

    // A cost-5 singer sings the cost-2 song; the 3 "extra" cost cannot pay the necklace.
    expect(testEngine.asPlayerOne().singSong(beOurGuest, necklaceSinger)).toBeSuccessfulCommand();
    // Finish the song's look-at-4 without taking a card.
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [] },
          { zone: "deck-bottom", cards: [inkedCard, drawnCard] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(testEngine.asServer().getAvailableInk("player_one")).toBe(0);
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 0, deck: 2 }),
    );
  });
});
