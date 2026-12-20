import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { oneJumpAhead } from "../../001/actions/164-one-jump-ahead";
import { ursulasShellNecklace } from "./033-ursulas-shell-necklace";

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

describe("Ursula's Shell Necklace", () => {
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
});

describe("Ursula's Shell Necklace — official rulings (CHORE-121)", () => {
  it("ruling: singing a cost 2 song with a cost 3 character generates no ink to pay for Now, Sing!", () => {
    const costTwoSong = createMockSong({
      id: "ursulas-shell-necklace-cost-two-song",
      name: "Cost Two Song",
      cost: 2,
      text: "A cost 2 song.",
    });
    const costThreeSinger = createMockCharacter({
      id: "ursulas-shell-necklace-cost-three-singer",
      name: "Cost Three Singer",
      cost: 3,
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [costTwoSong],
      inkwell: 0,
      play: [ursulasShellNecklace, { card: costThreeSinger, isDrying: false }],
      deck: [drawnCard, inkedCard],
    });

    expect(testEngine.asPlayerOne().singSong(costTwoSong, costThreeSinger)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().isExerted(costThreeSinger)).toBe(true);

    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({ hand: 0, deck: 2 }),
    );
  });
});
