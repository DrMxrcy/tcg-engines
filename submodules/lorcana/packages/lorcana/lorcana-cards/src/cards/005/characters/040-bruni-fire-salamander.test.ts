import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { bruniFireSalamander } from "./040-bruni-fire-salamander";
import { energyBlast } from "../../006/actions/131-energy-blast";

const evasiveAttacker = createMockCharacter({
  id: "bruni-salamander-attacker",
  name: "Evasive Attacker",
  cost: 3,
  strength: 3,
  willpower: 5,
  abilities: [{ id: "bruni-salamander-attacker-evasive", type: "keyword", keyword: "Evasive" }],
});

describe("Bruni - Fire Salamander", () => {
  describe("PARTING GIFT - When this character is banished, you may draw a card.", () => {
    it("may draw a card when banished in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: bruniFireSalamander, exerted: true }], hand: [], deck: 3 },
        { play: [{ card: evasiveAttacker, isDrying: false }], deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(evasiveAttacker, bruniFireSalamander),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(bruniFireSalamander)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(bruniFireSalamander, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("may draw a card when banished by an action", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [bruniFireSalamander], hand: [], deck: 3 },
        { hand: [energyBlast], inkwell: energyBlast.cost, deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().playCard(energyBlast, { targets: [bruniFireSalamander] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(bruniFireSalamander)).toBe("discard");
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(bruniFireSalamander, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("draws nothing when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: bruniFireSalamander, exerted: true }], hand: [], deck: 3 },
        { play: [{ card: evasiveAttacker, isDrying: false }], deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(evasiveAttacker, bruniFireSalamander),
      ).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(bruniFireSalamander, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});
