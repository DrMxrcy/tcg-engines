// Gain-lore replacement effects run per gaining player: each player gaining lore is its
// own event (CR 6.7.6 orders the players, active player first). A player blocked from
// gaining lore is skipped before their replacement runs, and a raising replacement
// applies even when the printed amount is 0.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "./index";
import type { Effect } from "@tcg/lorcana-types";

function action(id: string, effect: Effect) {
  return createMockAction({ id, name: id, cost: 0, abilities: [{ type: "action", effect }] });
}

// "Each player gains 1 lore. If you have less than 1 lore, they gain 3 instead."
// The condition reads the controller's lore, so it changes once the controller gains.
const eachPlayerLoreWithReplacement: Effect = {
  type: "gain-lore",
  amount: 1,
  target: "EACH_PLAYER",
  selfReplacement: {
    condition: {
      type: "condition",
      condition: {
        type: "comparison",
        left: { type: "lore", controller: "you" },
        comparison: "less",
        right: { type: "constant", value: 1 },
      },
    },
    value: 3,
  },
};

function playAsPlayerTwo(card: ReturnType<typeof action>, playerOnePlay: unknown[] = []) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: playerOnePlay as never[], deck: 5 },
    { hand: [card], deck: 5 },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().playCard(card)).toBeSuccessfulCommand();
  return g;
}

describe("gain-lore replacement runs per gaining player", () => {
  it("each player's gain is its own replacement event, active player first", () => {
    const g = playAsPlayerTwo(action("per-player-lore-replacement", eachPlayerLoreWithReplacement));
    // Player two (active, controller) gains first with the replacement; player one's
    // event is checked after that gain, so the replacement no longer applies.
    expect(g.getLore(PLAYER_TWO)).toBe(3);
    expect(g.getLore(PLAYER_ONE)).toBe(1);
  });

  it("a player blocked from gaining lore is skipped; the next player gets the replacement", () => {
    const blocker = createMockCharacter({
      id: "per-player-lore-blocker",
      name: "Lore Blocker",
      cost: 0,
      abilities: [
        {
          type: "static",
          effect: { type: "restriction", restriction: "cant-gain-lore", target: "OPPONENTS" },
        },
      ],
    });
    const g = playAsPlayerTwo(
      action("per-player-lore-replacement-blocked", eachPlayerLoreWithReplacement),
      [blocker],
    );
    expect(g.getLore(PLAYER_TWO)).toBe(0);
    expect(g.getLore(PLAYER_ONE)).toBe(3);
  });
});

describe("gain-lore base amount 0 with a raising self-replacement", () => {
  it("still gains the replaced amount", () => {
    const card = action("zero-base-lore-replacement", {
      type: "gain-lore",
      amount: 0,
      target: "CONTROLLER",
      selfReplacement: {
        condition: { type: "condition", condition: { type: "your-turn" } },
        value: 2,
      },
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [card], deck: 5 },
      { deck: 5 },
    );
    expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_ONE)).toBe(2);
  });
});
