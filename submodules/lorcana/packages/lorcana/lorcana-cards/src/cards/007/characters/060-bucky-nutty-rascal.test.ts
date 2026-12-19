import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { dragonFire } from "../../001/actions/130-dragon-fire";
import { buckyNuttyRascal } from "./060-bucky-nutty-rascal";

const attacker = createMockCharacter({
  id: "bucky-nutty-rascal-attacker",
  name: "Attacker",
  cost: 3,
  strength: 3,
  willpower: 6,
});

describe("Bucky - Nutty Rascal", () => {
  describe("POP! - When this character is banished in a challenge, you may draw a card.", () => {
    it("draws a card when banished in a challenge and you accept", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: buckyNuttyRascal, exerted: true }], deck: 3 },
        { play: [attacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(attacker, buckyNuttyRascal),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(buckyNuttyRascal, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("also triggers when it is banished while challenging", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: buckyNuttyRascal, isDrying: false }], deck: 3 },
        { play: [{ card: attacker, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(buckyNuttyRascal, attacker),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(buckyNuttyRascal)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(buckyNuttyRascal, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("does not trigger when banished outside a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [buckyNuttyRascal], deck: 3 },
        { hand: [dragonFire], inkwell: dragonFire.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().playCard(dragonFire, { targets: [buckyNuttyRascal] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(buckyNuttyRascal)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});
