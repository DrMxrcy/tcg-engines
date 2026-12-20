import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { drFacilierRemarkableGentleman } from "./039-dr-facilier-remarkable-gentleman";
import { friendsOnTheOtherSide } from "../actions/064-friends-on-the-other-side";
const fourthDeckCard = createMockCharacter({
  id: "facilier-fourth-deck",
  name: "Fourth Deck Card",
  cost: 4,
});

const testSong = createMockSong({
  id: "facilier-test-song",
  name: "Facilier Test Song",
  cost: 2,
  text: "A test song.",
});

const topDeckCard = createMockCharacter({
  id: "facilier-top-deck",
  name: "Top Deck Card",
  cost: 1,
});

const secondDeckCard = createMockCharacter({
  id: "facilier-second-deck",
  name: "Second Deck Card",
  cost: 2,
});

const bottomDeckCard = createMockCharacter({
  id: "facilier-bottom-deck",
  name: "Bottom Deck Card",
  cost: 3,
});

describe("Dr. Facilier - Remarkable Gentleman", () => {
  describe("DREAMS MADE REAL - Whenever you play a song, you may look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.", () => {
    it("triggers scry 2 when you play a song and accepts the optional", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [testSong],
        inkwell: testSong.cost,
        play: [drFacilierRemarkableGentleman],
        deck: [topDeckCard, secondDeckCard, bottomDeckCard],
      });

      expect(testEngine.asPlayerOne().playCard(testSong)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(drFacilierRemarkableGentleman),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [
            { zone: "deck-top", cards: [secondDeckCard] },
            { zone: "deck-bottom", cards: [bottomDeckCard] },
          ],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
        bottomDeckCard.id,
        topDeckCard.id,
        secondDeckCard.id,
      ]);
    });
  });
  it("ruling: Friends on the Other Side fully resolves (draws 2) before Dreams Made Real", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [friendsOnTheOtherSide],
      inkwell: friendsOnTheOtherSide.cost,
      play: [drFacilierRemarkableGentleman],
      // Bottom-first: fourthDeckCard is on top.
      deck: [bottomDeckCard, secondDeckCard, topDeckCard, fourthDeckCard],
    });

    expect(testEngine.asPlayerOne().playCard(friendsOnTheOtherSide)).toBeSuccessfulCommand();

    // The song's draw is already done while Dr. Facilier's trigger waits.
    expect(testEngine.asPlayerOne().getCardZone(fourthDeckCard)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(topDeckCard)).toBe("hand");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(drFacilierRemarkableGentleman),
    ).toBeSuccessfulCommand();
    // The look-at-2 sees the cards below the drawn ones.
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "deck-top", cards: [bottomDeckCard] },
          { zone: "deck-bottom", cards: [secondDeckCard] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      secondDeckCard.id,
      bottomDeckCard.id,
    ]);
  });
});
