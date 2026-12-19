import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { toWitherAFlower } from "./101-to-wither-a-flower";

const damagedOpposing = createMockCharacter({
  id: "to-wither-a-flower-damaged",
  name: "Damaged Opposing",
  cost: 2,
  willpower: 5,
});
const healthyOpposing = createMockCharacter({
  id: "to-wither-a-flower-healthy",
  name: "Healthy Opposing",
  cost: 2,
  willpower: 5,
});
const damagedMine = createMockCharacter({
  id: "to-wither-a-flower-mine",
  name: "Damaged Mine",
  cost: 2,
  willpower: 5,
});

describe("To Wither a Flower", () => {
  describe("Deal 2 damage to each opposing damaged character.", () => {
    it("deals 2 damage to each opposing damaged character only", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [toWitherAFlower],
          inkwell: toWitherAFlower.cost,
          play: [{ card: damagedMine, damage: 1 }],
          deck: 2,
        },
        { play: [{ card: damagedOpposing, damage: 1 }, healthyOpposing], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(toWitherAFlower)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getDamage(damagedOpposing)).toBe(3);
      expect(testEngine.asPlayerTwo().getDamage(healthyOpposing)).toBe(0);
      expect(testEngine.asPlayerOne().getDamage(damagedMine)).toBe(1);
    });
  });
});
