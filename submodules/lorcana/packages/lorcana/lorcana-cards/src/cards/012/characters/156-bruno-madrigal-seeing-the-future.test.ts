import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { brunoMadrigalSeeingTheFuture } from "./156-bruno-madrigal-seeing-the-future";

const opponentTop = createMockCharacter({
  id: "bruno-future-opponent-top",
  name: "Opponent Top",
  cost: 1,
});
const opponentSecond = createMockCharacter({
  id: "bruno-future-opponent-second",
  name: "Opponent Second",
  cost: 1,
});
const ownTop = createMockCharacter({ id: "bruno-future-own-top", name: "Own Top", cost: 1 });
const ownSecond = createMockCharacter({
  id: "bruno-future-own-second",
  name: "Own Second",
  cost: 1,
});

describe("Bruno Madrigal - Seeing the Future", () => {
  describe("CHANGE THE OUTCOME - When you play this character, you may look at the top card of chosen player's deck. Put it on either the top or the bottom of their deck.", () => {
    it("puts the top card of the opponent's deck on the bottom", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [brunoMadrigalSeeingTheFuture],
          inkwell: brunoMadrigalSeeingTheFuture.cost,
          deck: 2,
        },
        { hand: [], deck: [opponentSecond, opponentTop] },
      );

      expect(
        testEngine.asPlayerOne().playCard(brunoMadrigalSeeingTheFuture),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(brunoMadrigalSeeingTheFuture, {
          resolveOptional: true,
          playerTargets: PLAYER_TWO,
        }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingEffect(brunoMadrigalSeeingTheFuture, {
          destinations: [{ zone: "deck-bottom", cards: [opponentTop] }],
        }),
      ).toBeSuccessfulCommand();

      // The opponent's next draw is the card that was second from the top.
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opponentSecond)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(opponentTop)).toBe("deck");
    });

    it("keeps the top card of your own deck on top", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [brunoMadrigalSeeingTheFuture],
          inkwell: brunoMadrigalSeeingTheFuture.cost,
          deck: [ownSecond, ownTop],
        },
        { deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(brunoMadrigalSeeingTheFuture),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(brunoMadrigalSeeingTheFuture, {
          resolveOptional: true,
          playerTargets: PLAYER_ONE,
        }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingEffect(brunoMadrigalSeeingTheFuture, {
          destinations: [{ zone: "deck-top", cards: [ownTop] }],
        }),
      ).toBeSuccessfulCommand();

      // Your next draw is the card you kept on top.
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(ownTop)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(ownSecond)).toBe("deck");
    });

    it("leaves the deck unchanged when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [brunoMadrigalSeeingTheFuture],
          inkwell: brunoMadrigalSeeingTheFuture.cost,
          deck: 2,
        },
        { hand: [], deck: [opponentSecond, opponentTop] },
      );

      expect(
        testEngine.asPlayerOne().playCard(brunoMadrigalSeeingTheFuture),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(brunoMadrigalSeeingTheFuture, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opponentTop)).toBe("hand");
    });
  });
});
