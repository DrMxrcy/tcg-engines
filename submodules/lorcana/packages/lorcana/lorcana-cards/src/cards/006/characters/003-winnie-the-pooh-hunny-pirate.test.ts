import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { winnieThePoohHunnyPirate } from "./003-winnie-the-pooh-hunny-pirate";

const pirate = createMockCharacter({
  id: "winnie-hunny-pirate-pirate",
  name: "Pirate",
  cost: 3,
  classifications: ["Storyborn", "Pirate"],
});
const secondPirate = createMockCharacter({
  id: "winnie-hunny-pirate-second-pirate",
  name: "Second Pirate",
  cost: 2,
  classifications: ["Storyborn", "Pirate"],
});
const landlubber = createMockCharacter({
  id: "winnie-hunny-pirate-landlubber",
  name: "Landlubber",
  cost: 3,
  classifications: ["Storyborn", "Ally"],
});

function questWithPooh(hand: (typeof pirate)[], inkwell: number) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
    play: [{ card: winnieThePoohHunnyPirate, isDrying: false }],
    hand,
    inkwell,
    deck: 3,
  });

  expect(testEngine.asPlayerOne().quest(winnieThePoohHunnyPirate)).toBeSuccessfulCommand();
  // Support (optional) may also trigger: decline it, resolve the pirate discount.
  for (let i = 0; i < 3 && testEngine.asPlayerOne().getBagCount() > 0; i++) {
    testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: false });
  }
  return testEngine;
}

describe("Winnie the Pooh - Hunny Pirate", () => {
  describe("WE'RE PIRATES, YOU SEE - Whenever this character quests, you pay 1 {I} less for the next Pirate character you play this turn.", () => {
    it("reduces the cost of the next Pirate character by 1", () => {
      const testEngine = questWithPooh([pirate], 2);

      expect(testEngine.asPlayerOne().playCard(pirate)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(pirate)).toBe("play");
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });

    it("applies only to the next Pirate character", () => {
      const testEngine = questWithPooh([pirate, secondPirate], 3);

      expect(testEngine.asPlayerOne().playCard(pirate)).toBeSuccessfulCommand();
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(1);
      expect(testEngine.asPlayerOne().playCard(secondPirate)).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(secondPirate)).toBe("hand");
    });

    it("does not reduce the cost of a non-Pirate character", () => {
      const testEngine = questWithPooh([landlubber], 2);

      expect(testEngine.asPlayerOne().playCard(landlubber)).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(landlubber)).toBe("hand");
    });
  });
});
