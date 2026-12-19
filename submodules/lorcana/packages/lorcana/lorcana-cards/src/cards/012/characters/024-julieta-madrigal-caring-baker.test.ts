import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { julietaMadrigalCaringBaker } from "./024-julieta-madrigal-caring-baker";

const damagedAlly = createMockCharacter({
  id: "julieta-damaged-ally",
  name: "Damaged Ally",
  cost: 2,
  strength: 2,
  willpower: 5,
});

const damagedOpponent = createMockCharacter({
  id: "julieta-damaged-opponent",
  name: "Damaged Opponent",
  cost: 2,
  strength: 2,
  willpower: 5,
});

const damagedLocation = createMockLocation({
  id: "julieta-damaged-location",
  name: "Damaged Location",
  cost: 2,
  willpower: 6,
});

describe("Julieta Madrigal - Caring Baker", () => {
  describe("RESTORING RECIPE - When you play this character and whenever she quests, you may remove up to 1 damage from chosen character or location.", () => {
    it("removes 1 damage from a chosen character when played", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [julietaMadrigalCaringBaker],
        inkwell: julietaMadrigalCaringBaker.cost,
        play: [{ card: damagedAlly, damage: 3 }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(julietaMadrigalCaringBaker)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(julietaMadrigalCaringBaker, {
          resolveOptional: true,
          targets: [damagedAlly],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedAlly)).toBe(2);
    });

    it("can remove damage from an opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [julietaMadrigalCaringBaker],
          inkwell: julietaMadrigalCaringBaker.cost,
          deck: 2,
        },
        { play: [{ card: damagedOpponent, damage: 2 }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(julietaMadrigalCaringBaker)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(julietaMadrigalCaringBaker, {
          resolveOptional: true,
          targets: [damagedOpponent],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getDamage(damagedOpponent)).toBe(1);
    });

    it("removes 1 damage from a chosen location when she quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          { card: julietaMadrigalCaringBaker, isDrying: false },
          { card: damagedLocation, damage: 2 },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(julietaMadrigalCaringBaker)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(julietaMadrigalCaringBaker, {
          resolveOptional: true,
          targets: [damagedLocation],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedLocation)).toBe(1);
    });

    it("leaves damage in place when the optional effect is declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [julietaMadrigalCaringBaker],
        inkwell: julietaMadrigalCaringBaker.cost,
        play: [{ card: damagedAlly, damage: 3 }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(julietaMadrigalCaringBaker)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(julietaMadrigalCaringBaker, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedAlly)).toBe(3);
    });
  });
});
