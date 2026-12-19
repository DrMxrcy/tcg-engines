import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { jafarPowerhungryVizier } from "./193-jafar-power-hungry-vizier";

const inkCard = createMockCharacter({
  id: "jafar-vizier-ink-card",
  name: "Ink Card",
  cost: 1,
  inkable: true,
});
const opponentInkCard = createMockCharacter({
  id: "jafar-vizier-opponent-ink-card",
  name: "Opponent Ink Card",
  cost: 1,
  inkable: true,
});
const target = createMockCharacter({
  id: "jafar-vizier-target",
  name: "Target",
  cost: 3,
  willpower: 5,
});

describe("Jafar - Power-Hungry Vizier", () => {
  describe("YOU WILL BE PAID WHEN THE TIME COMES - During your turn, whenever a card is put into your inkwell, deal 1 damage to chosen character.", () => {
    it("deals 1 damage to the chosen character when you ink a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [jafarPowerhungryVizier], hand: [inkCard], deck: 3 },
        { play: [target], deck: 3 },
      );

      expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(jafarPowerhungryVizier, { targets: [target] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(1);
    });

    it("does not trigger when the opponent inks a card on their turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [jafarPowerhungryVizier], deck: 3 },
        { play: [target], hand: [opponentInkCard], deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().ink(opponentInkCard)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(0);
    });
  });
});
