import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { televisionSet } from "./178-television-set";

const revealedPuppy = createMockCharacter({
  id: "television-set-puppy",
  name: "Revealed Puppy",
  cost: 2,
  classifications: ["Storyborn", "Puppy"],
});

const notAPuppy = createMockCharacter({
  id: "television-set-miss",
  name: "Not a Puppy",
  cost: 2,
  classifications: ["Storyborn", "Hero"],
});

const secondDeckCard = createMockCharacter({
  id: "television-set-second",
  name: "Second Deck Card",
  cost: 1,
});

describe("Television Set", () => {
  it("shows the top card only to you, and a Puppy goes to your hand revealed", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [secondDeckCard, revealedPuppy],
      inkwell: 1,
      play: [televisionSet],
    });
    const puppyId = testEngine.findCardInstanceId(revealedPuppy, "deck", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(televisionSet, { ability: "IS IT ON YET?" }),
    ).toBeSuccessfulCommand();
    // "Look at" shows the card to you alone.
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(JSON.stringify(testEngine.asPlayerTwo().getBoard())).not.toContain(revealedPuppy.id);

    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [{ zone: "hand", cards: [puppyId] }],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(puppyId)).toBe("hand");
    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(1);
  });

  it("puts a non-Puppy card on the bottom of your deck without showing it to the opponent", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [secondDeckCard, notAPuppy],
      inkwell: 1,
      play: [televisionSet],
    });
    // The last card of the fixture deck is the top card.
    const topCardId = testEngine.findCardInstanceId(notAPuppy, "deck", PLAYER_ONE);
    const secondCardId = testEngine.findCardInstanceId(secondDeckCard, "deck", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(televisionSet, { ability: "IS IT ON YET?" }),
    ).toBeSuccessfulCommand();
    expect(JSON.stringify(testEngine.asPlayerTwo().getBoard())).not.toContain(notAPuppy.id);
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [{ zone: "hand", cards: [topCardId] }],
      }).success,
    ).toBe(false);
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [{ zone: "deck-bottom", cards: [topCardId] }],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual([
      topCardId,
      secondCardId,
    ]);
    const publicLog = testEngine
      .getServerEngine()
      .getRuntime()
      .getMoveLogHistory()
      .map((entry) => JSON.stringify(entry.public));
    expect(publicLog.join()).not.toContain(topCardId);
  });
});
