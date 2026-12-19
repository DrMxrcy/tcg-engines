import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { mirabelMadrigalCuriousChild } from "./010-mirabel-madrigal-curious-child";

const testSong = createMockSong({
  id: "mirabel-test-song",
  name: "Mirabel Test Song",
  cost: 2,
  text: "A song for testing reveal.",
});

const secondTestSong = createMockSong({
  id: "mirabel-second-test-song",
  name: "Mirabel Second Test Song",
  cost: 4,
  text: "Another song for testing reveal.",
});

describe("Mirabel Madrigal - Curious Child", () => {
  describe("YOU ARE A WONDER - When you play this character, you may reveal a song card in your hand to gain 1 lore.", () => {
    it("gains 1 lore when you reveal a song card from your hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [testSong, mirabelMadrigalCuriousChild],
        inkwell: mirabelMadrigalCuriousChild.cost,
        deck: 1,
      });

      const loreBefore = testEngine.getLore(PLAYER_ONE);

      expect(
        testEngine.asPlayerOne().playCard(mirabelMadrigalCuriousChild),
      ).toBeSuccessfulCommand();

      const bagCount = testEngine.asPlayerOne().getBagCount();
      expect(bagCount).toBeGreaterThan(0);

      // Accept the optional ability and reveal the song
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mirabelMadrigalCuriousChild, {
          resolveOptional: true,
          targets: [testSong],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(loreBefore + 1);
      // The song should still be in hand (reveal, not discard)
      expect(testEngine.asPlayerOne().getCardZone(testSong)).toBe("hand");
    });

    it("publishes both songs as selectable candidates in the optional prompt", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [testSong, secondTestSong, mirabelMadrigalCuriousChild],
        inkwell: mirabelMadrigalCuriousChild.cost,
        deck: 1,
      });

      expect(
        testEngine.asPlayerOne().playCard(mirabelMadrigalCuriousChild),
      ).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      const selectionContext = bagEffect?.selectionContext;
      expect(selectionContext?.kind).toBe("target-selection");
      if (selectionContext?.kind !== "target-selection") {
        throw new Error("Expected Mirabel to publish a song selection prompt");
      }

      const firstSongId = testEngine.findCardInstanceId(testSong, "hand", PLAYER_ONE);
      const secondSongId = testEngine.findCardInstanceId(secondTestSong, "hand", PLAYER_ONE);
      expect(selectionContext.allowedZones).toContain("hand");
      expect(selectionContext.cardCandidateIds).toEqual(
        expect.arrayContaining([firstSongId, secondSongId]),
      );
      expect(selectionContext.minSelections).toBe(1);
      expect(selectionContext.maxSelections).toBe(1);

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mirabelMadrigalCuriousChild, {
          resolveOptional: true,
          targets: [secondTestSong],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("does not gain lore when the optional ability is declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [testSong, mirabelMadrigalCuriousChild],
        inkwell: mirabelMadrigalCuriousChild.cost,
        deck: 1,
      });

      const loreBefore = testEngine.getLore(PLAYER_ONE);

      expect(
        testEngine.asPlayerOne().playCard(mirabelMadrigalCuriousChild),
      ).toBeSuccessfulCommand();

      // Decline the optional ability
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(mirabelMadrigalCuriousChild, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(loreBefore);
    });

    it("does not gain lore when no song card is in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mirabelMadrigalCuriousChild],
        inkwell: mirabelMadrigalCuriousChild.cost,
        deck: 1,
      });

      const loreBefore = testEngine.getLore(PLAYER_ONE);

      expect(
        testEngine.asPlayerOne().playCard(mirabelMadrigalCuriousChild),
      ).toBeSuccessfulCommand();

      // Even if we try to accept, there's no song to reveal so the ability should auto-resolve with no effect
      // The bag might not even appear, or it might auto-resolve
      const bagCount = testEngine.asPlayerOne().getBagCount();
      if (bagCount > 0) {
        expect(
          testEngine
            .asPlayerOne()
            .resolvePendingByCard(mirabelMadrigalCuriousChild, { resolveOptional: true }),
        ).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_ONE)).toBe(loreBefore);
    });
  });
});

const revealWindowFillers = [1, 2, 3, 4].map((n) =>
  createMockCharacter({
    id: `mirabel-reveal-filler-${n}`,
    name: `Reveal Filler ${n}`,
    cost: 1,
  }),
);

describe("Mirabel Madrigal - Curious Child - reveal window", () => {
  it("shows the revealed song to the opponent right after, then hides it again", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [testSong, mirabelMadrigalCuriousChild],
      inkwell: mirabelMadrigalCuriousChild.cost,
      play: revealWindowFillers.map((card) => ({ card, isDrying: false })),
      deck: 1,
    });

    expect(testEngine.asPlayerOne().playCard(mirabelMadrigalCuriousChild)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(mirabelMadrigalCuriousChild, {
        resolveOptional: true,
        targets: [testSong],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_ONE)).toBe(1);

    const songId = testEngine.findCardInstanceId(testSong, "hand", PLAYER_ONE);

    // Right after the reveal both players see the song's identity in the hand.
    expect(testEngine.getBoard("playerTwo").cards[songId]?.definitionId).toBe(testSong.id);
    expect(testEngine.getBoard("playerOne").cards[songId]?.definitionId).toBe(testSong.id);

    // The window is stateID-scoped: once it ends the card is still in hand but hidden again.
    for (const filler of revealWindowFillers) {
      expect(testEngine.asPlayerOne().quest(filler)).toBeSuccessfulCommand();
    }
    expect(testEngine.asPlayerOne().getCardZone(testSong)).toBe("hand");
    expect(testEngine.getBoard("playerTwo").cards[songId]?.definitionId).toBeUndefined();
    expect(testEngine.getBoard("playerOne").cards[songId]?.definitionId).toBe(testSong.id);
  });
});
