import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { redMoonRitual } from "./134-red-moon-ritual";

const singerFour = createMockCharacter({
  id: "red-moon-ritual-singer-four",
  name: "Singer Four",
  cost: 4,
});
const singerThree = createMockCharacter({
  id: "red-moon-ritual-singer-three",
  name: "Singer Three",
  cost: 3,
});
const singerTwo = createMockCharacter({
  id: "red-moon-ritual-singer-two",
  name: "Singer Two",
  cost: 2,
});
const victim = createMockCharacter({
  id: "red-moon-ritual-victim",
  name: "Victim",
  cost: 3,
  willpower: 9,
});

describe("Red Moon Ritual", () => {
  describe("Banish chosen character.", () => {
    it("banishes the chosen character when played for its ink cost", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [redMoonRitual], inkwell: redMoonRitual.cost, deck: 2 },
        { play: [victim], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(redMoonRitual, { targets: [victim] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(victim)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(redMoonRitual)).toBe("discard");
    });
  });

  describe("Sing Together 7", () => {
    it("can be sung for free by exerting characters with total cost 7", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [redMoonRitual],
          inkwell: 0,
          play: [
            { card: singerFour, isDrying: false },
            { card: singerThree, isDrying: false },
          ],
          deck: 2,
        },
        { play: [victim], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(redMoonRitual, {
          cost: { cost: "singTogether", singers: [singerFour, singerThree] as never },
          targets: [victim],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(singerFour)).toBe(true);
      expect(testEngine.asPlayerOne().isExerted(singerThree)).toBe(true);
      expect(testEngine.asPlayerTwo().getCardZone(victim)).toBe("discard");
    });

    it("cannot be sung by characters with total cost less than 7", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [redMoonRitual],
          inkwell: 0,
          play: [
            { card: singerFour, isDrying: false },
            { card: singerTwo, isDrying: false },
          ],
          deck: 2,
        },
        { play: [victim], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playSongTogether(redMoonRitual, [singerFour, singerTwo]),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(redMoonRitual)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(victim)).toBe("play");
    });
  });
});
