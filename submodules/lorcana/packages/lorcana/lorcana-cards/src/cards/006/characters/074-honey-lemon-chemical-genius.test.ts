import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { honeyLemonChemicalGenius } from "./074-honey-lemon-chemical-genius";

const opponentHandCard1 = createMockCharacter({
  id: "honeyLemonChemicalGenius-opp-hand-1",
  name: "Opponent Hand Card 1",
  cost: 1,
});

const opponentHandCard2 = createMockCharacter({
  id: "honeyLemonChemicalGenius-opp-hand-2",
  name: "Opponent Hand Card 2",
  cost: 2,
});

describe("Honey Lemon - Chemical Genius", () => {
  describe("HERE'S THE BEST PART - When you play this character, you may pay 2 {I} to have each opponent choose and discard a card.", () => {
    it("accepting pays 2 ink and the opponent chooses and discards a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [honeyLemonChemicalGenius],
          inkwell: honeyLemonChemicalGenius.cost + 2,
          deck: 2,
        },
        {
          hand: [opponentHandCard1, opponentHandCard2],
          deck: 2,
        },
      );

      expect(testEngine.asPlayerOne().playCard(honeyLemonChemicalGenius)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getAvailableInk("player_one")).toBe(2);
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(honeyLemonChemicalGenius, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      // The 2 {I} is paid as the effect resolves (CR 6.1.5.1).
      expect(testEngine.asPlayerOne().getAvailableInk("player_one")).toBe(0);

      const oppCard1Id = testEngine.findCardInstanceId(opponentHandCard1, "hand", "player_two");
      expect(
        testEngine.asPlayerTwo().resolveNextPending({ targets: [oppCard1Id] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(opponentHandCard1)).toBe("discard");
      expect(testEngine.asPlayerTwo().getCardZone(opponentHandCard2)).toBe("hand");
    });

    it("without 2 ink left after playing her, the opponent does not discard", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [honeyLemonChemicalGenius],
          inkwell: honeyLemonChemicalGenius.cost,
          deck: 2,
        },
        {
          hand: [opponentHandCard1, opponentHandCard2],
          deck: 2,
        },
      );

      expect(testEngine.asPlayerOne().playCard(honeyLemonChemicalGenius)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getAvailableInk("player_one")).toBe(0);

      // "[A] to [B]": the 2 {I} can't be paid, so accepting can't produce a legal
      // resolution and the discard never happens (CR 6.1.5.1).
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);

      expect(testEngine.asPlayerTwo().getPendingEffects()).toHaveLength(0);
      expect(testEngine.asPlayerTwo().getCardZone(opponentHandCard1)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(opponentHandCard2)).toBe("hand");
    });

    it("can decline the optional ability", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [honeyLemonChemicalGenius],
          inkwell: honeyLemonChemicalGenius.cost + 2,
          deck: 2,
        },
        {
          hand: [opponentHandCard1],
          deck: 2,
        },
      );

      expect(testEngine.asPlayerOne().playCard(honeyLemonChemicalGenius)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(honeyLemonChemicalGenius, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getAvailableInk("player_one")).toBe(2);
      expect(testEngine.asPlayerTwo().getPendingEffects()).toHaveLength(0);
      expect(testEngine.asPlayerTwo().getCardZone(opponentHandCard1)).toBe("hand");
    });
  });
});
