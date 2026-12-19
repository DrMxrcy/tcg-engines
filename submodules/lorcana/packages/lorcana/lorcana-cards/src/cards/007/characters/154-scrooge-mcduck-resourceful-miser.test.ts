import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { scroogeMcduckResourcefulMiser } from "./154-scrooge-mcduck-resourceful-miser";

const matchingItem = createMockItem({
  id: "matching-item",
  name: "Matching Item",
  cost: 2,
});

const nonMatchA = createMockCharacter({
  id: "non-match-a",
  name: "Non Match A",
  cost: 1,
});

const nonMatchB = createMockCharacter({
  id: "non-match-b",
  name: "Non Match B",
  cost: 3,
});

const nonMatchC = createMockCharacter({
  id: "non-match-c",
  name: "Non Match C",
  cost: 4,
});

const item1 = createMockItem({
  id: "item-1",
  name: "Item 1",
  cost: 1,
});

const item2 = createMockItem({
  id: "item-2",
  name: "Item 2",
  cost: 1,
});

const item3 = createMockItem({
  id: "item-3",
  name: "Item 3",
  cost: 1,
});

const item4 = createMockItem({
  id: "item-4",
  name: "Item 4",
  cost: 1,
});

describe("Scrooge McDuck - Resourceful Miser", () => {
  describe("FORTUNE HUNTER - When you play this character, look at the top 4 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.", () => {
    it("reveals an item card to hand, puts rest on bottom", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        inkwell: scroogeMcduckResourcefulMiser.cost,
        deck: [nonMatchA, matchingItem, nonMatchB, nonMatchC],
      });

      expect(
        testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser),
      ).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(scroogeMcduckResourcefulMiser),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [
            { zone: "hand", cards: [matchingItem] },
            { zone: "deck-bottom", cards: [nonMatchC, nonMatchB, nonMatchA] },
          ],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(matchingItem)).toBe("hand");
    });
  });

  describe("PUT IT TO GOOD USE - You may exert 4 items of yours to play this character for free.", () => {
    it("can be played for free by exerting 4 ready items you control", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3, item4],
        inkwell: 0,
      });

      const exertTargets = [
        testEngine.findCardInstanceId(item1, "play"),
        testEngine.findCardInstanceId(item2, "play"),
        testEngine.findCardInstanceId(item3, "play"),
        testEngine.findCardInstanceId(item4, "play"),
      ];

      expect(
        testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser, {
          cost: { cost: "exert-items", exertTargets },
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCard(item1).exerted).toBe(true);
      expect(testEngine.asPlayerOne().getCard(item2).exerted).toBe(true);
      expect(testEngine.asPlayerOne().getCard(item3).exerted).toBe(true);
      expect(testEngine.asPlayerOne().getCard(item4).exerted).toBe(true);
      expect(testEngine.asPlayerOne().getCard(scroogeMcduckResourcefulMiser).zone).toBe("play");
    });

    it("can still be played normally with ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        inkwell: scroogeMcduckResourcefulMiser.cost,
      });

      expect(
        testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCard(scroogeMcduckResourcefulMiser).zone).toBe("play");
    });

    it("cannot use exert cost with fewer than 4 items", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3],
        inkwell: 0,
      });

      const exertTargets = [
        testEngine.findCardInstanceId(item1, "play"),
        testEngine.findCardInstanceId(item2, "play"),
        testEngine.findCardInstanceId(item3, "play"),
      ];

      expect(
        testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser, {
          cost: { cost: "exert-items", exertTargets },
        }),
      ).not.toBeSuccessfulCommand();
    });

    it("cannot use exert cost with already exerted items", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3, item4],
        inkwell: 0,
      });

      testEngine.asServer().manualExertCard(item1);

      const exertTargets = [
        testEngine.findCardInstanceId(item1, "play"),
        testEngine.findCardInstanceId(item2, "play"),
        testEngine.findCardInstanceId(item3, "play"),
        testEngine.findCardInstanceId(item4, "play"),
      ];

      expect(
        testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser, {
          cost: { cost: "exert-items", exertTargets },
        }),
      ).not.toBeSuccessfulCommand();
    });

    it("appears in available moves when 4+ ready items are in play and ink is 0", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3, item4],
        inkwell: 0,
      });
      const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");

      const availableMoves = testEngine.asPlayerOne().getAvailableMoves();
      const playCardMove = availableMoves.find((m) => m.moveId === "playCard");
      expect(playCardMove).toBeDefined();
      expect(playCardMove!.selectableCardIds).toContain(scroogeId);
    });

    it("does not appear in available moves when fewer than 4 ready items are in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3],
        inkwell: 0,
      });

      const availableMoves = testEngine.asPlayerOne().getAvailableMoves();
      const playCardMove = availableMoves.find((m) => m.moveId === "playCard");
      if (playCardMove) {
        const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
        expect(playCardMove.selectableCardIds).not.toContain(scroogeId);
      }
    });

    it("does not appear in available moves when items are exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3, item4],
        inkwell: 0,
      });

      testEngine.asServer().manualExertCard(item1);

      const availableMoves = testEngine.asPlayerOne().getAvailableMoves();
      const playCardMove = availableMoves.find((m) => m.moveId === "playCard");
      if (playCardMove) {
        const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
        expect(playCardMove.selectableCardIds).not.toContain(scroogeId);
      }
    });
  });
});

describe('Scrooge McDuck - Resourceful Miser - not listed while "can\'t play characters" is active', () => {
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
      {
        hand: [scroogeMcduckResourcefulMiser],
        play: [item1, item2, item3, item4],
        inkwell: 0,
        deck: 5,
      },
      { hand: [noCharacters], inkwell: 1, deck: 5 },
    );
    const cardId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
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

describe("Scrooge McDuck - Resourceful Miser - exert-items candidates in getAvailableMoves", () => {
  const manyItems = Array.from({ length: 12 }, (_, index) =>
    createMockItem({ id: `many-item-${index + 1}`, name: `Many Item ${index + 1}`, cost: 1 }),
  );

  type FixtureEngine = ReturnType<typeof LorcanaMultiplayerTestEngine.createWithFixture>;

  // Makes the validator refuse the exert-items cost whenever `reject` says so,
  // and counts how often the cost is checked.
  function watchExertValidation(
    testEngine: FixtureEngine,
    reject: (exertTargets: string[]) => { code: string } | undefined,
  ) {
    const engine = testEngine.getEngineForView("playerOne");
    const validate = engine.validateMove.bind(engine);
    const calls = { exertChecks: 0 };
    (engine as { validateMove: unknown }).validateMove = (moveId: string, input: unknown) => {
      const args = (input as { args?: { cost?: string; exertTargets?: string[] } }).args;
      if (moveId === "playCard" && args?.cost === "exert-items") {
        calls.exertChecks += 1;
        const rejection = reject((args.exertTargets ?? []).map(String));
        if (rejection) return { valid: false, reason: "rejected", code: rejection.code };
      }
      return (validate as (m: string, i: unknown) => unknown)(moveId, input);
    };
    return calls;
  }

  // The board view shows every card ready while the game state keeps some
  // items exerted, so only the validator's per-target check can tell them apart.
  function showEveryCardReady(testEngine: FixtureEngine) {
    const engine = testEngine.getEngineForView("playerOne");
    const getBoard = engine.getBoard.bind(engine);
    (engine as { getBoard: unknown }).getBoard = () => {
      const board = getBoard() as unknown as { cards: Record<string, object> };
      const cards = Object.fromEntries(
        Object.entries(board.cards).map(([id, card]) => [id, { ...card, exerted: false }]),
      );
      return { ...board, cards };
    };
  }

  // A board of `items` where the items at `exertedIndexes` are exerted in the
  // game state; the validator rejects them as exert targets.
  function boardWithExertedItems(items: typeof manyItems, exertedIndexes: number[]) {
    return LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: items.map((card, index) =>
        exertedIndexes.includes(index) ? { card, exerted: true } : card,
      ),
      inkwell: 0,
    });
  }

  function listsScrooge(
    testEngine: { asPlayerOne(): { getAvailableMoves(): unknown } },
    id: string,
  ) {
    const playCardMove = (
      testEngine.asPlayerOne().getAvailableMoves() as Array<{
        moveId: string;
        selectableCardIds?: string[];
      }>
    ).find((m) => m.moveId === "playCard");
    return (playCardMove?.selectableCardIds ?? []).includes(id);
  }

  it("falls back to other sets when the validator rejects items the per-target check accepts", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: [item1, item2, item3, item4, manyItems[0], manyItems[1]],
      inkwell: 0,
    });
    const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
    const badItem = String(testEngine.findCardInstanceId(item1, "play"));
    watchExertValidation(testEngine, (targets) =>
      targets.includes(badItem) ? { code: "EXERT_TARGET_MUST_BE_READY" } : undefined,
    );

    expect(listsScrooge(testEngine, scroogeId)).toBe(true);
  });

  it("checks the cost once when the rejection has nothing to do with the exert targets", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: manyItems,
      inkwell: 0,
    });
    const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
    const calls = watchExertValidation(testEngine, () => ({ code: "CANNOT_PLAY_CHARACTERS" }));

    expect(listsScrooge(testEngine, scroogeId)).toBe(false);
    expect(calls.exertChecks).toBe(1);
  });

  it("stops after a bounded number of checks on a wide board", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: manyItems,
      inkwell: 0,
    });
    const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
    const calls = watchExertValidation(testEngine, () => ({ code: "EXERT_TARGET_MUST_BE_READY" }));

    expect(listsScrooge(testEngine, scroogeId)).toBe(false);
    // C(12, 4) = 495 combinations exist; the list checks at most 64.
    expect(calls.exertChecks).toBe(64);
  });

  it("checks the cost once when the first four ready items pay", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: manyItems.slice(0, 10),
      inkwell: 0,
    });
    const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
    const calls = watchExertValidation(testEngine, () => undefined);

    expect(listsScrooge(testEngine, scroogeId)).toBe(true);
    expect(calls.exertChecks).toBe(1);
  });

  it("lists the play on a wide board when the first item cannot be exerted", () => {
    const testEngine = boardWithExertedItems(manyItems.slice(0, 10), [0]);
    const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
    showEveryCardReady(testEngine);
    const calls = watchExertValidation(testEngine, () => undefined);

    expect(listsScrooge(testEngine, scroogeId)).toBe(true);
    expect(calls.exertChecks).toBe(1);
  });

  it("lists the play when items that cannot be exerted are spread across the board", () => {
    const testEngine = boardWithExertedItems(manyItems, [0, 4, 8]);
    const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
    showEveryCardReady(testEngine);
    const calls = watchExertValidation(testEngine, () => undefined);

    expect(listsScrooge(testEngine, scroogeId)).toBe(true);
    expect(calls.exertChecks).toBe(1);
  });

  for (const boardSize of [8, 9, 10]) {
    it(`lists the play for every set of unexertable items that leaves four on a board of ${boardSize}`, () => {
      const items = manyItems.slice(0, boardSize);
      const misses: string[] = [];
      let boards = 0;
      for (let mask = 0; mask < 1 << boardSize; mask++) {
        const exertedIndexes = items.map((_, index) => index).filter((i) => mask & (1 << i));
        if (boardSize - exertedIndexes.length < 4) continue;
        boards += 1;
        const testEngine = boardWithExertedItems(items, exertedIndexes);
        const scroogeId = testEngine.findCardInstanceId(scroogeMcduckResourcefulMiser, "hand");
        showEveryCardReady(testEngine);
        const calls = watchExertValidation(testEngine, () => undefined);
        if (!listsScrooge(testEngine, scroogeId) || calls.exertChecks !== 1) {
          misses.push(`[${exertedIndexes.join(",")}] checks=${calls.exertChecks}`);
        }
      }
      expect(boards).toBeGreaterThan(0);
      expect(misses).toEqual([]);
    }, 120_000);
  }
});

describe('Scrooge McDuck - Resourceful Miser - "can\'t play characters" costs one exert-items check', () => {
  it("does not try other item combinations when the real validator rejects the play", () => {
    const wideBoard = Array.from({ length: 12 }, (_, index) =>
      createMockItem({ id: `wide-item-${index + 1}`, name: `Wide Item ${index + 1}`, cost: 1 }),
    );
    const noCharacters = createMockAction({
      id: "cant-play-characters-restrictor-2",
      name: "No Characters Two",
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
      { hand: [scroogeMcduckResourcefulMiser], play: wideBoard, inkwell: 0, deck: 5 },
      { hand: [noCharacters], inkwell: 1, deck: 5 },
    );
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().playCard(noCharacters)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    const engine = testEngine.getEngineForView("playerOne");
    const validate = engine.validateMove.bind(engine);
    let exertChecks = 0;
    (engine as { validateMove: unknown }).validateMove = (moveId: string, input: unknown) => {
      if ((input as { args?: { cost?: string } }).args?.cost === "exert-items") exertChecks += 1;
      return (validate as (m: string, i: unknown) => unknown)(moveId, input);
    };

    testEngine.asPlayerOne().getAvailableMoves();
    expect(exertChecks).toBe(1);
  });
});
