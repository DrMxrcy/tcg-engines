import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { ingeniousDevice } from "../../010/items/201-ingenious-device";
import { belleApprenticeInventor } from "./159-belle-apprentice-inventor";
import { theBlackCauldron } from "../../010/items/032-the-black-cauldron";

const testItem = createMockItem({
  id: "test-item",
  name: "Test Item",
  cost: 2,
});

const testItem2 = createMockItem({
  id: "test-item-2",
  name: "Test Item 2",
  cost: 1,
});

const damageTarget = createMockCharacter({
  id: "belle-apprentice-inventor-damage-target",
  name: "Damage Target",
  cost: 2,
  strength: 2,
  willpower: 5,
});

describe("Belle - Apprentice Inventor", () => {
  describe("WHAT A MESS - During your turn, you may banish chosen item of yours to play this character for free.", () => {
    it("can be played for free by banishing an item you control", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [belleApprenticeInventor],
        play: [testItem],
        inkwell: 0,
      });
      const sacrificeTarget = testEngine.findCardInstanceId(testItem, "play");

      expect(
        testEngine.asPlayerOne().playCard(belleApprenticeInventor, {
          cost: { cost: "sacrifice", sacrificeTarget },
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCard(testItem).zone).toBe("discard");
      expect(testEngine.asPlayerOne().getCard(belleApprenticeInventor).zone).toBe("play");
    });

    it("triggers abilities on the item banished for the sacrifice cost", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [belleApprenticeInventor],
          play: [ingeniousDevice],
          inkwell: 0,
        },
        {
          play: [damageTarget],
        },
      );
      const sacrificeTarget = testEngine.findCardInstanceId(ingeniousDevice, "play");

      expect(
        testEngine.asPlayerOne().playCard(belleApprenticeInventor, {
          cost: { cost: "sacrifice", sacrificeTarget },
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(ingeniousDevice, {
          targets: [damageTarget],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getDamage(damageTarget)).toBe(3);
    });

    it("can still be played normally with ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [belleApprenticeInventor],
        inkwell: belleApprenticeInventor.cost,
      });

      expect(testEngine.asPlayerOne().playCard(belleApprenticeInventor)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCard(belleApprenticeInventor).zone).toBe("play");
    });

    it("cannot sacrifice an item you don't control", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [belleApprenticeInventor],
          play: [testItem],
          inkwell: 0,
        },
        {
          play: [testItem2],
        },
      );
      const opponentItemId = testEngine.findCardInstanceId(testItem2, "play", "player_two");

      expect(
        testEngine.asPlayerOne().playCard(belleApprenticeInventor, {
          cost: { cost: "sacrifice", sacrificeTarget: opponentItemId },
        }),
      ).not.toBeSuccessfulCommand();
    });

    it("cannot use sacrifice cost without an item in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [belleApprenticeInventor],
        inkwell: 0,
      });
      const invalidSacrificeTarget = testEngine.findCardInstanceId(belleApprenticeInventor, "hand");

      expect(
        testEngine.asPlayerOne().playCard(belleApprenticeInventor, {
          cost: { cost: "sacrifice", sacrificeTarget: invalidSacrificeTarget },
        }),
      ).not.toBeSuccessfulCommand();
    });

    it("appears in available moves when an item is in play and ink is 0", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [belleApprenticeInventor],
        play: [testItem],
        inkwell: 0,
      });
      const belleId = testEngine.findCardInstanceId(belleApprenticeInventor, "hand");

      const availableMoves = testEngine.asPlayerOne().getAvailableMoves();
      const playCardMove = availableMoves.find((m) => m.moveId === "playCard");
      expect(playCardMove).toBeDefined();
      expect(playCardMove!.selectableCardIds).toContain(belleId);
    });

    it("does not appear in available moves when no items are in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [belleApprenticeInventor],
        inkwell: 0,
      });

      const availableMoves = testEngine.asPlayerOne().getAvailableMoves();
      const playCardMove = availableMoves.find((m) => m.moveId === "playCard");
      if (playCardMove) {
        const belleId = testEngine.findCardInstanceId(belleApprenticeInventor, "hand");
        expect(playCardMove.selectableCardIds).not.toContain(belleId);
      }
    });
  });
});

describe('Belle - Apprentice Inventor - not listed while "can\'t play characters" is active', () => {
  it("is not offered by getAvailableMoves", () => {
    const noCharacters = createMockAction({
      id: "cant-play-characters-restrictor",
      name: "No Characters",
      cost: 1,
      abilities: [
        {
          type: "action",
          effect: {
            type: "restriction",
            restriction: "cant-play-characters",
            target: "OPPONENTS",
            duration: "until-start-of-next-turn",
          },
        },
      ] as never,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [belleApprenticeInventor], play: [testItem], inkwell: 0, deck: 5 },
      { hand: [noCharacters], inkwell: 1, deck: 5 },
    );
    const cardId = testEngine.findCardInstanceId(belleApprenticeInventor, "hand");
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().playCard(noCharacters)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    const playCardMove = testEngine
      .asPlayerOne()
      .getAvailableMoves()
      .find((m) => m.moveId === "playCard");
    expect(playCardMove?.selectableCardIds ?? []).not.toContain(cardId);
  });
});

describe("Belle - Apprentice Inventor - CR 4.3.2 with The Black Cauldron", () => {
  // CR 4.3.2 (2.3.0) and the Hyperia City release notes: banishing The Black Cauldron to pay
  // What a Mess for a Belle under it sends the whole stack, Belle included, to the discard;
  // Belle is then played from the discard (the zone she changed to during the process).
  it("banishing the Cauldron she is under sends the stack to discard, then plays Belle from there", () => {
    const stackedSoldier = createMockCharacter({
      id: "belle-cauldron-stacked-soldier",
      name: "Stacked Soldier",
      cost: 2,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [theBlackCauldron, belleApprenticeInventor, stackedSoldier],
      inkwell: 1,
      deck: 5,
    });
    engine.putCardUnder(theBlackCauldron, belleApprenticeInventor);
    engine.putCardUnder(theBlackCauldron, stackedSoldier);
    expect(engine.getCardsUnder(theBlackCauldron)).toHaveLength(2);
    expect(
      engine.asPlayerOne().activateAbility(theBlackCauldron, { ability: "RISE AND JOIN ME!" }),
    ).toBeSuccessfulCommand();

    const sacrificeTarget = engine.findCardInstanceId(theBlackCauldron, "play");
    expect(
      engine.asPlayerOne().playCard(belleApprenticeInventor, {
        cost: { cost: "sacrifice", sacrificeTarget },
      }),
    ).toBeSuccessfulCommand();

    expect(engine.asPlayerOne().getCardZone(belleApprenticeInventor)).toBe("play");
    expect(engine.asPlayerOne().getCardZone(theBlackCauldron)).toBe("discard");
    expect(engine.asPlayerOne().getCardZone(stackedSoldier)).toBe("discard");
  });
});
