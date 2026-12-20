import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { weveGotALotToDo } from "./168-weve-got-a-lot-to-do";

const opposingItem = createMockItem({
  id: "weve-got-a-lot-to-do-item",
  name: "Opposing Item",
  cost: 3,
});
const ownLocation = createMockLocation({
  id: "weve-got-a-lot-to-do-location",
  name: "Own Location",
  cost: 2,
});
const opposingCharacter = createMockCharacter({
  id: "weve-got-a-lot-to-do-character",
  name: "Opposing Character",
  cost: 2,
});

describe("We've Got a Lot to Do!", () => {
  describe("Put chosen item or location into its player's inkwell facedown and exerted.", () => {
    it("puts a chosen opposing item into its player's inkwell facedown and exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [weveGotALotToDo], inkwell: weveGotALotToDo.cost, deck: 2 },
        { play: [opposingItem], inkwell: 0, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(weveGotALotToDo, { targets: [opposingItem] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(opposingItem)).toBe("inkwell");
      expect(testEngine.getCardPublicFaceState(opposingItem, "inkwell", PLAYER_TWO)).toBe(
        "faceDown",
      );
      const [inkedItemId] = testEngine.getCardInstanceIdsInZone("inkwell", PLAYER_TWO);
      expect(testEngine.asServer().getCard(inkedItemId!)?.exerted).toBe(true);
      expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ inkwell: 1, play: 0 });
    });

    it("puts your own chosen location into your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [weveGotALotToDo], inkwell: weveGotALotToDo.cost, play: [ownLocation], deck: 2 },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(weveGotALotToDo, { targets: [ownLocation] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ownLocation)).toBe("inkwell");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: weveGotALotToDo.cost + 1 });
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });

    it("cannot choose a character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [weveGotALotToDo], inkwell: weveGotALotToDo.cost, deck: 2 },
        { play: [opposingCharacter], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(weveGotALotToDo, { targets: [opposingCharacter] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingCharacter)).toBe("play");
    });
  });
});
