import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "./index";

const source = createMockCharacter({
  id: "or-choice-input",
  name: "Choice Source",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "play", on: "SELF", timing: "when" },
      effect: {
        type: "or",
        options: [
          { type: "exert", target: "SELF" },
          { type: "gain-keyword", keyword: "Rush", duration: "this-turn", target: "SELF" },
        ],
      },
    },
  ],
});

describe("or choice request validation", () => {
  for (const deferred of [false, true]) {
    for (const choiceIndex of [-1, 0.5, 2, 100]) {
      it(`rejects ${choiceIndex} from ${deferred ? "pending effect" : "bag"} without consuming the choice`, () => {
        const game = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [source], inkwell: 1 });
        expect(game.asPlayerOne().playCard(source)).toBeSuccessfulCommand();
        if (deferred) {
          expect(game.asPlayerOne().resolvePendingByCard(source, {})).toBeSuccessfulCommand();
          expect(game.asPlayerOne().getPendingEffects()).toHaveLength(1);
        }
        expect(
          game.asPlayerOne().resolvePendingByCard(source, { choiceIndex }),
        ).not.toBeSuccessfulCommand();
        expect(game.asPlayerOne().hasKeyword(source, "Rush")).toBe(false);
        expect(game.asPlayerOne().isExerted(source)).toBe(false);
        expect(
          game.asPlayerOne().resolvePendingByCard(source, { choiceIndex: 1 }),
        ).toBeSuccessfulCommand();
        expect(game.asPlayerOne().hasKeyword(source, "Rush")).toBe(true);
        expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
        expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
      });
    }
  }
});

// Plan 353, CR 1.7.7: only a printed mode can be chosen, also when it is sent along with the
// answer to an earlier question or with the card itself.
describe("a mode that does not exist, sent ahead", () => {
  for (const type of ["or", "choice"] as const) {
    const modal = {
      type,
      ...(type === "choice" ? { chooser: "CONTROLLER" } : {}),
      options: [
        { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        { type: "gain-lore", amount: 3, target: "CONTROLLER" },
      ],
    };
    const action = (id: string, effect: unknown) =>
      createMockAction({ id, name: id, cost: 1, abilities: [{ type: "action", effect }] as never });

    it(`is refused with the "yes" to a "you may" (${type})`, () => {
      const card = action("may-choose", { type: "optional", chooser: "CONTROLLER", effect: modal });
      const game = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [card], inkwell: 1 });
      const player = game.asPlayerOne();
      expect(player.playCard(card)).toBeSuccessfulCommand();
      expect(
        player.resolveNextPending({ resolveOptional: true, choiceIndex: 9 }),
      ).not.toBeSuccessfulCommand();
      expect(game.getLore(PLAYER_ONE)).toBe(0);
      expect(
        player.resolveNextPending({ resolveOptional: true, choiceIndex: 1 }),
      ).toBeSuccessfulCommand();
      expect(game.getLore(PLAYER_ONE)).toBe(3);
    });

    it(`does not become the last mode when it is sent with the card (${type})`, () => {
      const card = action("choose", modal);
      const game = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [card], inkwell: 1 });
      const player = game.asPlayerOne();
      const played = player.playCard(card, { choiceIndex: 9 });
      expect(game.getLore(PLAYER_ONE)).toBe(0);
      if (!played.success) return;
      expect(player.resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
      expect(game.getLore(PLAYER_ONE)).toBe(1);
    });
  }
});
