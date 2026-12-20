import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { powerlineWorldsGreatestRockStar } from "../../009/characters/110-powerline-worlds-greatest-rock-star";
import { whenYouNeedHelpJustCall } from "./032-when-you-need-help-just-call";

// Handoff 3 item 3. A card played for free still resolves its own text; the
// "If an opponent has more characters in play than you" condition is checked as
// When You Need Help, Just Call resolves (CR 6.1.2).
const singableSong = createMockSong({
  id: "wynh-powerline-sing-song",
  name: "Singable Song",
  cost: 3,
  text: "A cheap song for singing.",
  abilities: [],
});
const cheapCharacter = createMockCharacter({
  id: "wynh-powerline-cheap-character",
  name: "Cheap Character",
  cost: 2,
});
const opposingA = createMockCharacter({ id: "wynh-powerline-opp-a", name: "Opp A", cost: 1 });
const opposingB = createMockCharacter({ id: "wynh-powerline-opp-b", name: "Opp B", cost: 1 });
const fillerA = createMockCharacter({ id: "wynh-powerline-filler-a", name: "Filler A", cost: 5 });
const fillerB = createMockCharacter({ id: "wynh-powerline-filler-b", name: "Filler B", cost: 6 });
const fillerC = createMockCharacter({ id: "wynh-powerline-filler-c", name: "Filler C", cost: 7 });

function setup(opposingPlay: (typeof opposingA)[]) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [singableSong, cheapCharacter],
      inkwell: 0,
      // Fixture deck: last = top. The song is among the top 4.
      deck: [fillerA, fillerB, fillerC, whenYouNeedHelpJustCall],
      play: [{ card: powerlineWorldsGreatestRockStar, isDrying: false }],
    },
    { play: opposingPlay, deck: 3 },
  );
}

function singAndPlayFromMashUp(testEngine: ReturnType<typeof setup>) {
  expect(
    testEngine.asPlayerOne().singSong(singableSong, powerlineWorldsGreatestRockStar),
  ).toBeSuccessfulCommand();
  expect(
    testEngine.asPlayerOne().resolvePendingByCard(powerlineWorldsGreatestRockStar, {
      destinations: [
        { zone: "play", cards: [whenYouNeedHelpJustCall] },
        { zone: "deck-bottom", cards: [fillerA, fillerB, fillerC] },
      ],
    }),
  ).toBeSuccessfulCommand();
}

describe("When You Need Help, Just Call - played free by Powerline's MASH-UP", () => {
  it("condition false (opponent has fewer characters): no free character play", () => {
    // You: Powerline (1). Opponent: 0.
    const testEngine = setup([]);
    singAndPlayFromMashUp(testEngine);

    const pending = testEngine.asPlayerOne().getPendingEffects();
    if (pending.length > 0) {
      const cheapId = testEngine.findCardInstanceId(cheapCharacter, "hand", "player_one");
      testEngine.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [cheapId] });
    }

    expect(testEngine.asPlayerOne().getCardZone(whenYouNeedHelpJustCall)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(cheapCharacter)).toBe("hand");
  });

  it("condition false (equal character counts): no free character play", () => {
    // You: Powerline (1). Opponent: 1.
    const testEngine = setup([opposingA]);
    singAndPlayFromMashUp(testEngine);

    const pending = testEngine.asPlayerOne().getPendingEffects();
    if (pending.length > 0) {
      const cheapId = testEngine.findCardInstanceId(cheapCharacter, "hand", "player_one");
      testEngine.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [cheapId] });
    }

    expect(testEngine.asPlayerOne().getCardZone(whenYouNeedHelpJustCall)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(cheapCharacter)).toBe("hand");
  });

  it("condition true (opponent has more characters): plays a cost-4-or-less character for free", () => {
    // You: Powerline (1). Opponent: 2.
    const testEngine = setup([opposingA, opposingB]);
    singAndPlayFromMashUp(testEngine);

    const cheapId = testEngine.findCardInstanceId(cheapCharacter, "hand", "player_one");
    expect(
      testEngine.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [cheapId] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(whenYouNeedHelpJustCall)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(cheapCharacter)).toBe("play");
  });
});
