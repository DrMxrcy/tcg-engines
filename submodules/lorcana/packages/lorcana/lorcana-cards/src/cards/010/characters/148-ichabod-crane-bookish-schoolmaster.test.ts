import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { ichabodCraneBookishSchoolmaster } from "./148-ichabod-crane-bookish-schoolmaster";

const costFive = createMockCharacter({ id: "ichabod-cost-five", name: "Cost Five", cost: 5 });
const costFour = createMockCharacter({ id: "ichabod-cost-four", name: "Cost Four", cost: 4 });

describe("Ichabod Crane - Bookish Schoolmaster", () => {
  describe("WELL-READ - Whenever this character quests, if you've played a character with cost 5 or more this turn, put the top card of your deck into your inkwell facedown and exerted.", () => {
    it("inks the top card of your deck after a cost 5 character was played this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [ichabodCraneBookishSchoolmaster],
        hand: [costFive],
        inkwell: costFive.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(costFive)).toBeSuccessfulCommand();
      const inkwellBefore = testEngine.asPlayerOne().getZonesCardCount().inkwell;
      const deckBefore = testEngine.asPlayerOne().getZonesCardCount().deck;

      expect(
        testEngine.asPlayerOne().quest(ichabodCraneBookishSchoolmaster),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getZonesCardCount().inkwell).toBe(inkwellBefore + 1);
      expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(deckBefore - 1);
    });

    it("does nothing when only a character with cost 4 was played this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [ichabodCraneBookishSchoolmaster],
        hand: [costFour],
        inkwell: costFour.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(costFour)).toBeSuccessfulCommand();
      const inkwellBefore = testEngine.asPlayerOne().getZonesCardCount().inkwell;

      expect(
        testEngine.asPlayerOne().quest(ichabodCraneBookishSchoolmaster),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getZonesCardCount().inkwell).toBe(inkwellBefore);
    });

    it("does nothing when a cost 5 character is in play but was not played this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [ichabodCraneBookishSchoolmaster, costFive],
        deck: 3,
      });
      const inkwellBefore = testEngine.asPlayerOne().getZonesCardCount().inkwell;

      expect(
        testEngine.asPlayerOne().quest(ichabodCraneBookishSchoolmaster),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getZonesCardCount().inkwell).toBe(inkwellBefore);
    });
  });
});
