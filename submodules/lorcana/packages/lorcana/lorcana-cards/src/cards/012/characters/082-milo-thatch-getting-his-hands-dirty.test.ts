import { describe, expect, it } from "bun:test";
import type { ZoneId } from "@tcg/lorcana-engine";
import {
  LorcanaMultiplayerTestEngine,
  LorcanaTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { miloThatchGettingHisHandsDirty } from "./082-milo-thatch-getting-his-hands-dirty";

const handFodder = createMockCharacter({
  id: "milo-hand-fodder",
  name: "Hand Fodder",
  cost: 1,
});

const fodderA = createMockCharacter({
  id: "milo-fodder-a",
  name: "Fodder A",
  cost: 1,
});

const fodderB = createMockCharacter({
  id: "milo-fodder-b",
  name: "Fodder B",
  cost: 1,
});

const targetCharacter = createMockCharacter({
  id: "milo-target-character",
  name: "Target Character",
  cost: 4,
  strength: 3,
  willpower: 3,
  lore: 1,
});

describe("Milo Thatch - Getting His Hands Dirty", () => {
  describe("SCHOLAR'S GAMBIT - When you play this character, you may choose and discard a card to return chosen character to their player's hand.", () => {
    it("discards a card and returns opponent's chosen character to their hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [miloThatchGettingHisHandsDirty, handFodder],
          inkwell: miloThatchGettingHisHandsDirty.cost,
          deck: 5,
        },
        {
          play: [targetCharacter],
          deck: 5,
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(miloThatchGettingHisHandsDirty),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(miloThatchGettingHisHandsDirty, {
          resolveOptional: true,
          targets: [handFodder, targetCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(handFodder)).toBe("discard");
      expect(testEngine.asPlayerTwo().getCardZone(targetCharacter)).toBe("hand");
    });

    it("is optional - nothing happens when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [miloThatchGettingHisHandsDirty, handFodder],
          inkwell: miloThatchGettingHisHandsDirty.cost,
          deck: 5,
        },
        {
          play: [targetCharacter],
          deck: 5,
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(miloThatchGettingHisHandsDirty),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(miloThatchGettingHisHandsDirty, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(handFodder)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(targetCharacter)).toBe("play");
    });
  });

  describe("PRACTICAL KNOWLEDGE - At the end of your turn, if 2 or more cards were put into your discard this turn, draw a card.", () => {
    it("draws a card at end of turn when 2+ cards entered your discard", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [miloThatchGettingHisHandsDirty],
          hand: [fodderA, fodderB],
          deck: 3,
        },
        {
          deck: 3,
        },
      );

      const handCountBefore = testEngine.asPlayerOne().getZonesCardCount().hand;

      const fodderAId = testEngine.findCardInstanceId(fodderA, "hand", PLAYER_ONE);
      const fodderBId = testEngine.findCardInstanceId(fodderB, "hand", PLAYER_ONE);
      expect(
        testEngine.asServer().manualMoveCard(fodderAId, `discard:${PLAYER_ONE}` as ZoneId),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asServer().manualMoveCard(fodderBId, `discard:${PLAYER_ONE}` as ZoneId),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(miloThatchGettingHisHandsDirty),
        ).toBeSuccessfulCommand();
      }

      // Hand started at handCountBefore, 2 were moved to discard (-2), then draw (+1)
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(handCountBefore - 2 + 1);
      expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(2);
    });

    it("does not draw a card when fewer than 2 cards entered your discard", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [miloThatchGettingHisHandsDirty],
          hand: [fodderA],
          deck: 3,
        },
        {
          deck: 3,
        },
      );

      const fodderAId = testEngine.findCardInstanceId(fodderA, "hand", PLAYER_ONE);
      expect(
        testEngine.asServer().manualMoveCard(fodderAId, `discard:${PLAYER_ONE}` as ZoneId),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      // Condition not met - deck should still be 3
      expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(3);
    });

    it("does not draw when no cards entered your discard this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [miloThatchGettingHisHandsDirty],
          deck: 3,
        },
        {
          deck: 3,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(3);
    });
  });

  describe("Ward", () => {
    it("exposes Ward through the runtime card model", () => {
      const testEngine = new LorcanaTestEngine({
        play: [miloThatchGettingHisHandsDirty],
      });

      expect(miloThatchGettingHisHandsDirty.missingImplementation).toBeUndefined();
      expect(miloThatchGettingHisHandsDirty.missingTests).toBeUndefined();
      expect(testEngine.getCardModel(miloThatchGettingHisHandsDirty).hasWard()).toBe(true);
    });
  });
});

describe("Milo Thatch - Getting His Hands Dirty - SCHOLAR'S GAMBIT limits", () => {
  // CR 6.1.5.1: in "[A] to [B]", if [A] can't be performed, [B] doesn't happen.
  it("returns nothing when there is no card to discard", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [miloThatchGettingHisHandsDirty],
        inkwell: miloThatchGettingHisHandsDirty.cost,
        deck: 5,
      },
      { play: [targetCharacter], deck: 5 },
    );

    expect(
      testEngine.asPlayerOne().playCard(miloThatchGettingHisHandsDirty),
    ).toBeSuccessfulCommand();
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      testEngine.asPlayerOne().resolvePendingByCard(miloThatchGettingHisHandsDirty, {
        resolveOptional: true,
        targets: [targetCharacter],
      });
    }

    expect(testEngine.asPlayerTwo().getCardZone(targetCharacter)).toBe("play");
  });

  it("can return one of your own characters, Milo included", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [miloThatchGettingHisHandsDirty, handFodder],
      inkwell: miloThatchGettingHisHandsDirty.cost,
      deck: 5,
    });

    expect(
      testEngine.asPlayerOne().playCard(miloThatchGettingHisHandsDirty),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(miloThatchGettingHisHandsDirty, {
        resolveOptional: true,
        targets: [handFodder, miloThatchGettingHisHandsDirty],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(handFodder)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(miloThatchGettingHisHandsDirty)).toBe("hand");
  });
});

describe("Milo Thatch - Getting His Hands Dirty - PRACTICAL KNOWLEDGE limits", () => {
  it("counts two actions played this turn", () => {
    const actionA = createMockAction({ id: "milo-action-a", name: "Action A", cost: 0 });
    const actionB = createMockAction({ id: "milo-action-b", name: "Action B", cost: 0 });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [miloThatchGettingHisHandsDirty], hand: [actionA, actionB], deck: 3 },
      { deck: 3 },
    );

    expect(testEngine.asPlayerOne().playCard(actionA)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(actionB)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2, discard: 2 });
  });

  it("does not count cards put into the opponent's discard", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [miloThatchGettingHisHandsDirty], deck: 3 },
      { hand: [fodderA, fodderB], deck: 3 },
    );
    for (const id of testEngine.getCardInstanceIdsInZone("hand", PLAYER_TWO)) {
      expect(
        testEngine.asServer().manualMoveCard(id, `discard:${PLAYER_TWO}` as ZoneId),
      ).toBeSuccessfulCommand();
    }

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
  });

  it("does not trigger at the end of the opponent's turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [miloThatchGettingHisHandsDirty], hand: [fodderA, fodderB], deck: 3 },
      { deck: 3 },
    );
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    for (const id of testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE)) {
      expect(
        testEngine.asServer().manualMoveCard(id, `discard:${PLAYER_ONE}` as ZoneId),
      ).toBeSuccessfulCommand();
    }

    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    // Only the normal draw of the new turn.
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
  });
});
