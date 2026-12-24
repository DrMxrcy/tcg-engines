import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "./index";

const vanilla = createMockCharacter({ id: "no-candidate-vanilla", name: "Vanilla", cost: 1 });
const optional = (id: string, effect: object) =>
  createMockAction({
    id,
    name: id,
    cost: 1,
    abilities: [
      { type: "action", effect: { type: "optional", chooser: "CONTROLLER", effect } },
    ] as never,
  });
const maySomeoneDraw = optional("may-someone-draw", {
  type: "draw",
  amount: 1,
  target: "CHOSEN_PLAYER",
});
const someoneDraws = createMockAction({
  id: "someone-draws",
  name: "someone-draws",
  cost: 1,
  abilities: [
    { type: "action", effect: { type: "draw", amount: 1, target: "CHOSEN_PLAYER" } },
  ] as never,
});
const mayBanishItem = optional("may-banish-item", {
  type: "banish",
  target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["item"] },
});

// Plan 297: an empty candidate list means that nothing is legal, not that all is.
describe("targets sent to a prompt without candidates for them", () => {
  const setup = (card: typeof maySomeoneDraw) => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [card], play: [vanilla], inkwell: 1, deck: 3 },
      { play: [vanilla], deck: 3 },
    );
    expect(engine.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
    return {
      engine,
      one: engine.asPlayerOne(),
      character: engine.getCardInstanceIdsInZone("play", PLAYER_TWO)[0]!,
      answer: (targets: string[]) =>
        engine.asPlayerOne().resolveNextPending({ resolveOptional: true, targets } as never),
    };
  };

  it("a chosen player has to be a player", () => {
    const { engine, one, character, answer } = setup(maySomeoneDraw);
    expect(answer(["player_nine"]).success).toBe(false);
    expect(answer([character]).success).toBe(false);
    expect(answer([PLAYER_TWO, PLAYER_ONE]).success).toBe(false);
    expect(answer([PLAYER_TWO])).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(1);
    expect(one.getPendingEffects()).toHaveLength(0);
  });

  it("declining still works", () => {
    const { engine, one } = setup(maySomeoneDraw);
    expect(one.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(0);
  });

  it("also when the prompt is not optional", () => {
    const { engine, one, character } = setup(someoneDraws);
    const answer = (targets: string[]) => one.resolveNextPending({ targets } as never);
    expect(answer([character]).success).toBe(false);
    expect(answer(["player_nine"]).success).toBe(false);
    expect(answer([PLAYER_TWO])).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(1);
  });

  it("a card is refused when no card is legal, and nothing blocks the game", () => {
    const { engine, one, character, answer } = setup(mayBanishItem);
    if (one.getPendingEffects().length > 0) {
      expect(answer([character]).success).toBe(false);
      expect(answer([])).toBeSuccessfulCommand();
    }
    expect(engine.getCardInstanceIdsInZone("play", PLAYER_TWO)).toEqual([character]);
    expect(one.passTurn()).toBeSuccessfulCommand();
  });
});
