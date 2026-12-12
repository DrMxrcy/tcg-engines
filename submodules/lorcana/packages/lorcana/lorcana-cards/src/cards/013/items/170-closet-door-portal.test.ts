import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { closetDoorPortal } from "./170-closet-door-portal";

const filler1 = createMockCharacter({ id: "closet-door-filler-1", name: "Filler 1", cost: 1 });
const filler2 = createMockCharacter({ id: "closet-door-filler-2", name: "Filler 2", cost: 1 });
const sixCostCharacter = createMockCharacter({
  id: "closet-door-six-cost-character",
  name: "Six Cost Character",
  cost: 6,
});
const sevenCostCharacter = createMockCharacter({
  id: "closet-door-seven-cost-character",
  name: "Seven Cost Character",
  cost: 7,
});
const sevenCostItem = createMockItem({
  id: "closet-door-seven-cost-item",
  name: "Seven Cost Item",
  cost: 7,
});

describe("Closet Door Portal", () => {
  describe("WHO'S THERE? - {E}, 2 {I} — Look at the top 3 cards of your deck. You may reveal a character, item, or location card with cost 6 or less and play it for free.", () => {
    const setup = (revealed: ReturnType<typeof createMockCharacter>) =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: closetDoorPortal, exerted: false }],
        inkwell: 2,
        deck: [filler1, filler2, revealed],
      });

    it("plays a cost-6 character for free, then the portal goes into the inkwell facedown and exerted", () => {
      const testEngine = setup(sixCostCharacter);

      expect(testEngine.asPlayerOne().activateAbility(closetDoorPortal)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [
            { zone: "play", cards: [sixCostCharacter] },
            { zone: "deck-bottom", cards: [filler1, filler2] },
          ],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(sixCostCharacter)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(closetDoorPortal)).toBe("inkwell");
    });

    it("refuses to play a cost-7 character for free", () => {
      const testEngine = setup(sevenCostCharacter);

      expect(testEngine.asPlayerOne().activateAbility(closetDoorPortal)).toBeSuccessfulCommand();
      const result = testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "play", cards: [sevenCostCharacter] },
          { zone: "deck-bottom", cards: [filler1, filler2] },
        ],
      });

      expect(result.success).toBe(false);
      expect(testEngine.asPlayerOne().getCardZone(sevenCostCharacter)).not.toBe("play");
    });

    it("refuses to play a cost-7 item for free", () => {
      const testEngine = setup(sevenCostItem as never);

      expect(testEngine.asPlayerOne().activateAbility(closetDoorPortal)).toBeSuccessfulCommand();
      const result = testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "play", cards: [sevenCostItem] },
          { zone: "deck-bottom", cards: [filler1, filler2] },
        ],
      });

      expect(result.success).toBe(false);
      expect(testEngine.asPlayerOne().getCardZone(sevenCostItem)).not.toBe("play");
    });
  });
});
