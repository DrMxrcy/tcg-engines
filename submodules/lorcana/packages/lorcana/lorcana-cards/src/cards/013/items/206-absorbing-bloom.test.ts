import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { absorbingBloom } from "./206-absorbing-bloom";

const bloomAttacker = createMockCharacter({
  id: "absorbing-bloom-attacker",
  name: "Bloom Attacker",
  cost: 2,
  strength: 5,
  willpower: 5,
});

const bloomDefender = createMockCharacter({
  id: "absorbing-bloom-defender",
  name: "Bloom Defender",
  cost: 2,
  strength: 1,
  willpower: 1,
});

const handCard = createMockCharacter({
  id: "absorbing-bloom-hand-card",
  name: "Bloom Hand Card",
  cost: 9,
});

describe("Absorbing Bloom", () => {
  describe("METAMORPHOSIS - {E}, 1 {I} — If a character was banished in a challenge this turn, draw a card.", () => {
    it("draws a card when a character was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [absorbingBloom, bloomAttacker],
          inkwell: 1,
          hand: [handCard],
          deck: 4,
        },
        {
          play: [{ card: bloomDefender, exerted: true }],
          deck: 4,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(bloomAttacker, bloomDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(bloomDefender)).toBe("discard");

      const handBefore = testEngine.asPlayerOne().getZonesCardCount().hand;
      expect(testEngine.asPlayerOne().activateAbility(absorbingBloom)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(absorbingBloom)).toBe(true);
      expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(handBefore + 1);
    });

    // CRD 4.4.3-4.4.4 + 6.7.2.1: the "If" clause is checked as the effect resolves, not to activate.
    it("can be activated with no effect when no character was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [absorbingBloom],
          inkwell: 2,
          hand: [handCard],
          deck: 4,
        },
        {
          deck: 4,
        },
      );

      const handBefore = testEngine.asPlayerOne().getZonesCardCount().hand;
      expect(testEngine.asPlayerOne().activateAbility(absorbingBloom)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(absorbingBloom)).toBe(true);
      expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(handBefore);
    });
  });
});
