import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { rayaFierceProtector } from "./121-raya-fierce-protector";

const allyOne = createMockCharacter({ id: "raya-fierce-protector-ally-one", name: "Ally One", cost: 2, willpower: 5 });
const allyTwo = createMockCharacter({ id: "raya-fierce-protector-ally-two", name: "Ally Two", cost: 2, willpower: 5 });
const defender = createMockCharacter({ id: "raya-fierce-protector-defender", name: "Defender", cost: 2, strength: 0, willpower: 9 });

function challengeWith(myPlay: Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]["play"]) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: myPlay, deck: 2 },
    { play: [{ card: defender, exerted: true }], damage: 0, deck: 2 } as never,
  );

  expect(testEngine.asPlayerOne().challenge(rayaFierceProtector, defender)).toBeSuccessfulCommand();
  if (testEngine.asPlayerOne().getBagCount() > 0) {
    expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
  }
  return testEngine;
}

describe("Raya - Fierce Protector", () => {
  describe("DON'T CROSS ME - Whenever this character challenges another character, gain 1 lore for each other damaged character you have in play.", () => {
    it("gains 1 lore for each other damaged character you have in play", () => {
      const testEngine = challengeWith([
        { card: rayaFierceProtector, isDrying: false },
        { card: allyOne, damage: 1 },
        { card: allyTwo, damage: 2 },
      ]);

      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });

    it("gains no lore when you have no other damaged characters", () => {
      const testEngine = challengeWith([
        { card: rayaFierceProtector, isDrying: false },
        allyOne,
      ]);

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not count Raya herself", () => {
      const testEngine = challengeWith([{ card: rayaFierceProtector, isDrying: false, damage: 1 }]);

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });
  });
});
