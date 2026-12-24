import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
} from "./index";

const hero = createMockCharacter({ id: "malformed-hero", name: "Hero", cost: 1, lore: 1 });
const relic = createMockItem({
  id: "malformed-relic",
  name: "Relic",
  cost: 9,
});

function send(game: LorcanaMultiplayerTestEngine, move: string, args: unknown) {
  const runtime = game.getServerEngine().getRuntime();
  return runtime.processCommand(
    { commandID: `malformed-${move}`, move, input: { args } } as never,
    PLAYER_ONE,
    runtime.getCurrentStateID(),
    Date.now(),
    "player",
  );
}

describe("malformed move input", () => {
  it("a mulligan that is not a list of cards is refused, not thrown", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 10 },
      { deck: 10 },
      { skipPreGame: false },
    );
    expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE).success).toBe(true);
    expect(game.getCurrentPhase()).toBe("mulligan");

    for (const cardsToMulligan of [5, "card", {}, [5], [["card"]]]) {
      expect(send(game, "alterHand", { playerId: PLAYER_ONE, cardsToMulligan })).toMatchObject({
        success: false,
        errorCode: "MALFORMED_MOVE_INPUT",
      });
    }
    expect(game.asLorcanaPlayerOne().mulligan([]).success).toBe(true);
  });

  it("a card id wrapped in a list does not stand for the card", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [hero, relic], deck: 2 },
      { deck: 2 },
    );
    const heroId = game.findCardInstanceId(hero, "play", PLAYER_ONE);

    expect(send(game, "quest", { cardId: [heroId] })).toMatchObject({
      success: false,
      errorCode: "MALFORMED_MOVE_INPUT",
    });
    for (const args of [
      { cost: "shift", shiftTarget: heroId, discardCards: [heroId, [heroId]] },
      { cost: "shift", shiftTarget: [heroId] },
      { cost: "exert-items", exertTargets: [[heroId]] },
      { cost: "standard", targets: [[heroId]] },
    ]) {
      expect(send(game, "playCard", { cardId: heroId, ...args })).toMatchObject({
        success: false,
        errorCode: "MALFORMED_MOVE_INPUT",
      });
    }
    expect(game.asServer().getLore(PLAYER_ONE)).toBe(0);
    expect(send(game, "quest", { cardId: heroId }).success).toBe(true);
    expect(game.asServer().getLore(PLAYER_ONE)).toBe(1);
  });

  it("a move without a payload is refused on the server, not thrown", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 2 }, { deck: 2 });
    for (const move of ["playCard", "activateAbility", "resolveEffect", "resolveBag", "quest"]) {
      for (const payload of [null, undefined]) {
        expect(
          game.asServer().dispatch(move as never, PLAYER_ONE as never, payload as never).success,
        ).toBe(false);
      }
    }
  });

  it("missing arguments and a validator that throws refuse the move", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 2 }, { deck: 2 });
    expect(send(game, "quest", undefined).success).toBe(false);
    expect(send(game, "playCard", null).success).toBe(false);

    const quest = game.getServerEngine().getRuntime().getRuntimeConfig().moves.quest!;
    const validate = quest.validate;
    quest.validate = () => {
      throw new TypeError("broken validator");
    };
    try {
      expect(send(game, "quest", {})).toMatchObject({
        success: false,
        errorCode: "EXECUTION_ERROR",
      });
    } finally {
      quest.validate = validate;
    }
  });
});
