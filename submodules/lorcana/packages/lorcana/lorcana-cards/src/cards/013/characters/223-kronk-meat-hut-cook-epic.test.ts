import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { kronkMeatHutCookEpic } from "./223-kronk-meat-hut-cook-epic";

const drawnCard = createMockCharacter({
  id: "kronk-meat-hut-cook-drawn",
  name: "Drawn Card",
  cost: 1,
});
const handCard = createMockCharacter({
  id: "kronk-meat-hut-cook-hand",
  name: "Hand Card",
  cost: 1,
});
const challenger = createMockCharacter({
  id: "kronk-meat-hut-cook-challenger",
  name: "Challenger",
  cost: 3,
  strength: 3,
  willpower: 5,
});

describe("Kronk - Meat Hut Cook", () => {
  describe("PICKUP! - Once during your turn, you may pay 1 {I} to draw a card, then choose and discard a card.", () => {
    it("pays 1 ink to draw a card, then discards the chosen card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: kronkMeatHutCookEpic, isDrying: false }],
        hand: [handCard],
        deck: [drawnCard],
        inkwell: 1,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(kronkMeatHutCookEpic, { ability: "PICKUP!" }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 2, deck: 0 });

      const handCardId = testEngine.findCardInstanceId(handCard, "hand", PLAYER_ONE);
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [handCardId] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(handCard)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(drawnCard)).toBe("hand");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, discard: 1 });
      expect(testEngine.asPlayerOne().isExerted(kronkMeatHutCookEpic)).toBe(false);
    });

    it("can be used only once per turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: kronkMeatHutCookEpic, isDrying: false }],
        hand: [handCard],
        deck: [drawnCard, drawnCard],
        inkwell: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(kronkMeatHutCookEpic, { ability: "PICKUP!" }),
      ).toBeSuccessfulCommand();
      const handCardId = testEngine.findCardInstanceId(handCard, "hand", PLAYER_ONE);
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [handCardId] }),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().activateAbility(kronkMeatHutCookEpic, { ability: "PICKUP!" }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(1);
    });

    it("cannot be used without 1 ink available", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: kronkMeatHutCookEpic, isDrying: false }],
        hand: [handCard],
        deck: [drawnCard],
        inkwell: 0,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(kronkMeatHutCookEpic, { ability: "PICKUP!" }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 1, discard: 0 });
    });

    it("cannot be used during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: kronkMeatHutCookEpic, isDrying: false }],
          hand: [handCard],
          deck: [drawnCard],
          inkwell: 1,
        },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().activateAbility(kronkMeatHutCookEpic, { ability: "PICKUP!" }),
      ).not.toBeSuccessfulCommand();
    });
  });

  describe("Resist +1", () => {
    it("takes 1 less damage when challenged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: kronkMeatHutCookEpic, exerted: true }], deck: 2 },
        { play: [challenger], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(challenger, kronkMeatHutCookEpic),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(kronkMeatHutCookEpic)).toBe(2);
    });
  });
});
