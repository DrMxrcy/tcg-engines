import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { energyBlast } from "./131-energy-blast";

const target = createMockCharacter({
  id: "energy-blast-target",
  name: "Target",
  cost: 5,
  willpower: 9,
});

describe("Energy Blast", () => {
  describe("Banish chosen character. Draw a card.", () => {
    it("banishes the chosen character and draws a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [energyBlast], inkwell: energyBlast.cost, deck: 3 },
        { play: [target], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(energyBlast, { targets: [target] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getCardZone(target)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2, discard: 1 });
    });

    it("can banish your own character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [energyBlast],
        inkwell: energyBlast.cost,
        play: [target],
        deck: 3,
      });

      expect(
        testEngine.asPlayerOne().playCard(energyBlast, { targets: [target] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardZone(target)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });
  });
});
