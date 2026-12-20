import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { vineEntranceOminousPassageway } from "./207-vine-entrance-ominous-passageway";

const floodbornOne = createMockCharacter({
  id: "vine-entrance-floodborn-one",
  name: "Floodborn One",
  cost: 2,
  classifications: ["Floodborn"],
});

const floodbornTwo = createMockCharacter({
  id: "vine-entrance-floodborn-two",
  name: "Floodborn Two",
  cost: 2,
  classifications: ["Floodborn"],
});

const storybornMover = createMockCharacter({
  id: "vine-entrance-storyborn",
  name: "Storyborn Mover",
  cost: 2,
  classifications: ["Storyborn"],
});

const target = createMockCharacter({
  id: "vine-entrance-target",
  name: "Target",
  cost: 3,
  willpower: 6,
});

describe("Vine Entrance - Ominous Passageway", () => {
  describe("ROOT OF POWER - The first time a Floodborn character moves here each turn, you may deal 1 damage to chosen character.", () => {
    it("deals 1 damage to a chosen character when a Floodborn character moves here", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [vineEntranceOminousPassageway, { card: floodbornOne, isDrying: false }],
          inkwell: 1,
          deck: 2,
        },
        { play: [target], deck: 2 },
      );

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(floodbornOne, vineEntranceOminousPassageway),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vineEntranceOminousPassageway, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(1);
    });

    it("only triggers the first time a Floodborn character moves here each turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            vineEntranceOminousPassageway,
            { card: floodbornOne, isDrying: false },
            { card: floodbornTwo, isDrying: false },
          ],
          inkwell: 2,
          deck: 2,
        },
        { play: [target], deck: 2 },
      );

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(floodbornOne, vineEntranceOminousPassageway),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vineEntranceOminousPassageway, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(floodbornTwo, vineEntranceOminousPassageway),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(1);
    });

    it("triggers again on a later turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            vineEntranceOminousPassageway,
            { card: floodbornOne, isDrying: false },
            { card: floodbornTwo, isDrying: false },
          ],
          inkwell: 2,
          deck: 2,
        },
        { play: [target], deck: 2 },
      );

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(floodbornOne, vineEntranceOminousPassageway),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vineEntranceOminousPassageway, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(1);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(floodbornTwo, vineEntranceOminousPassageway),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vineEntranceOminousPassageway, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(2);
    });

    it("does not trigger when a non-Floodborn character moves here", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [vineEntranceOminousPassageway, { card: storybornMover, isDrying: false }],
          inkwell: 1,
          deck: 2,
        },
        { play: [target], deck: 2 },
      );

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(storybornMover, vineEntranceOminousPassageway),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(0);
    });
  });
});
