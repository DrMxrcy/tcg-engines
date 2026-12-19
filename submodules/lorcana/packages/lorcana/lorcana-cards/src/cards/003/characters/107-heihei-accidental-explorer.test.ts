import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { heiheiAccidentalExplorer } from "./107-heihei-accidental-explorer";

const firstLocation = createMockLocation({
  id: "heihei-accidental-explorer-first",
  name: "First Location",
  cost: 1,
  moveCost: 1,
});
const secondLocation = createMockLocation({
  id: "heihei-accidental-explorer-second",
  name: "Second Location",
  cost: 1,
  moveCost: 1,
});

describe("HeiHei - Accidental Explorer", () => {
  describe("MINDLESS WANDERING - Once per turn, when this character moves to a location, each opponent loses 1 lore.", () => {
    it("makes each opponent lose 1 lore when he moves to a location", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [heiheiAccidentalExplorer, firstLocation], inkwell: 1, deck: 2 },
        { lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().moveCharacterToLocation(heiheiAccidentalExplorer, firstLocation),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
    });

    it("triggers only once per turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [heiheiAccidentalExplorer, firstLocation, secondLocation], inkwell: 2, deck: 2 },
        { lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().moveCharacterToLocation(heiheiAccidentalExplorer, firstLocation),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }
      expect(
        testEngine.asPlayerOne().moveCharacterToLocation(heiheiAccidentalExplorer, secondLocation),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
    });
  });
});
