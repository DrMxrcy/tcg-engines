import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { cowerBeforeMe } from "./198-cower-before-me";

const first = createMockCharacter({
  id: "cower-before-me-first",
  name: "First",
  cost: 2,
  strength: 1,
  willpower: 5,
});
const second = createMockCharacter({
  id: "cower-before-me-second",
  name: "Second",
  cost: 2,
  strength: 1,
  willpower: 5,
});
const third = createMockCharacter({
  id: "cower-before-me-third",
  name: "Third",
  cost: 2,
  strength: 1,
  willpower: 5,
});
const myTarget = createMockCharacter({
  id: "cower-before-me-my-target",
  name: "My Target",
  cost: 2,
  strength: 0,
  willpower: 9,
});

describe("Cower Before Me!", () => {
  describe("Up to 2 chosen opposing characters can't challenge during their next turn.", () => {
    it("stops the 2 chosen characters from challenging during their next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [cowerBeforeMe],
          inkwell: cowerBeforeMe.cost,
          play: [{ card: myTarget, exerted: true }],
          deck: 3,
        },
        { play: [first, second, third], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(cowerBeforeMe, { targets: [first, second] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().canChallenge(first, myTarget)).toBe(false);
      expect(testEngine.asPlayerTwo().canChallenge(second, myTarget)).toBe(false);
      expect(testEngine.asPlayerTwo().canChallenge(third, myTarget)).toBe(true);
      expect(testEngine.asPlayerTwo().challenge(first, myTarget)).not.toBeSuccessfulCommand();
    });

    it("ends after their next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [cowerBeforeMe],
          inkwell: cowerBeforeMe.cost,
          play: [{ card: myTarget, exerted: true }],
          deck: 3,
        },
        { play: [first, second], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(cowerBeforeMe, { targets: [first, second] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().canChallenge(first, myTarget)).toBe(false);
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      // myTarget readied at the start of your turn: quest to exert it again.
      expect(testEngine.asPlayerOne().quest(myTarget)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      // Their next turn has ended: on their following turn they can challenge again.
      expect(testEngine.asPlayerTwo().canChallenge(first, myTarget)).toBe(true);
      expect(testEngine.asPlayerTwo().canChallenge(second, myTarget)).toBe(true);
    });

    it("can choose a single character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [cowerBeforeMe],
          inkwell: cowerBeforeMe.cost,
          play: [{ card: myTarget, exerted: true }],
          deck: 3,
        },
        { play: [first, second], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(cowerBeforeMe, { targets: [first] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().canChallenge(first, myTarget)).toBe(false);
      expect(testEngine.asPlayerTwo().canChallenge(second, myTarget)).toBe(true);
    });
  });
});
