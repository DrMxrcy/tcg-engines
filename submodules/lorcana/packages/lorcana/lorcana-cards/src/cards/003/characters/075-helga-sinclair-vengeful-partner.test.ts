import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { helgaSinclairVengefulPartner } from "./075-helga-sinclair-vengeful-partner";

const attacker = createMockCharacter({
  id: "helga-vengeful-partner-attacker",
  name: "Attacker",
  cost: 4,
  strength: 3,
  willpower: 9,
});
const sturdyDefender = createMockCharacter({
  id: "helga-vengeful-partner-defender",
  name: "Sturdy Defender",
  cost: 4,
  strength: 3,
  willpower: 9,
});
const weakAttacker = createMockCharacter({
  id: "helga-vengeful-partner-weak-attacker",
  name: "Weak Attacker",
  cost: 1,
  strength: 0,
  willpower: 9,
});

describe("Helga Sinclair - Vengeful Partner", () => {
  describe("NOTHING PERSONAL - When this character is challenged and banished, banish the challenging character.", () => {
    it("banishes the challenging character when she is challenged and banished", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: helgaSinclairVengefulPartner, exerted: true }], deck: 2 },
        { play: [attacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(attacker, helgaSinclairVengefulPartner),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(helgaSinclairVengefulPartner),
        ).toBeSuccessfulCommand();
      }

      expect(testEngine.asPlayerOne().getCardZone(helgaSinclairVengefulPartner)).toBe("discard");
      expect(testEngine.asPlayerTwo().getCardZone(attacker)).toBe("discard");
    });

    it("does nothing when she is challenged but not banished", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: helgaSinclairVengefulPartner, exerted: true }], deck: 2 },
        { play: [weakAttacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(weakAttacker, helgaSinclairVengefulPartner),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(helgaSinclairVengefulPartner)).toBe("play");
      expect(testEngine.asPlayerTwo().getCardZone(weakAttacker)).toBe("play");
    });

    it("does not banish the defender when she is banished while challenging", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: helgaSinclairVengefulPartner, isDrying: false }], deck: 2 },
        { play: [{ card: sturdyDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(helgaSinclairVengefulPartner, sturdyDefender),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(helgaSinclairVengefulPartner)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getCardZone(sturdyDefender)).toBe("play");
    });
  });
});
