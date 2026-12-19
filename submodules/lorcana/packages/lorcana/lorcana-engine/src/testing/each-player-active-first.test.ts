// CR 6.7.6: when a resolving effect has several players act at once, the active player
// performs their part first, then the others in turn order. Triggers queued by each
// player's part therefore reach the bag active player first.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockItem,
} from "./index";
import type { Effect } from "@tcg/lorcana-types";

type TriggerEvent = "draw" | "gain-lore" | "lose-lore" | "discard" | "ink-drop-gained";

function watcher(id: string, event: TriggerEvent) {
  return createMockItem({
    id,
    name: id,
    cost: 0,
    abilities: [
      {
        type: "triggered",
        trigger: {
          event,
          on: event === "discard" ? "CONTROLLER" : "YOU",
          timing: "whenever",
          // Mills only reach discard triggers that opt in to deck-origin cards (CR 7.3.4).
          ...(event === "discard" ? { restrictions: [{ type: "from-deck" as const }] } : {}),
        },
        effect: {
          type: "optional",
          chooser: "CONTROLLER",
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        },
      },
    ],
  });
}

function eachPlayerAction(id: string, effect: Effect) {
  return createMockAction({
    id,
    name: id,
    cost: 0,
    abilities: [{ type: "action", effect }],
  });
}

function bagControllersWhenPlayerTwoActs(
  effect: Effect,
  event: TriggerEvent,
  fixtureExtras: { lore?: number; deck?: number } = {},
) {
  const action = eachPlayerAction(`active-first-${event}-action`, effect);
  const watcherOne = watcher(`active-first-${event}-watcher-one`, event);
  const watcherTwo = watcher(`active-first-${event}-watcher-two`, event);
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [watcherOne], deck: fixtureExtras.deck ?? 5, lore: fixtureExtras.lore ?? 0 },
    {
      hand: [action],
      play: [watcherTwo],
      deck: fixtureExtras.deck ?? 5,
      lore: fixtureExtras.lore ?? 0,
    },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  // Player two's own draw step can queue a watcher trigger; settle it before the action.
  for (const entry of g.asPlayerTwo().getBagEffects()) {
    expect(
      g.asPlayerTwo().resolveBag(entry.id, { resolveOptional: false }),
    ).toBeSuccessfulCommand();
  }
  expect(g.asPlayerTwo().playCard(action)).toBeSuccessfulCommand();
  return g
    .asPlayerTwo()
    .getBagEffects()
    .map((entry) => entry.controllerId);
}

describe("each-player effects act active player first (CR 6.7.6)", () => {
  for (const [label, effect, event, extras] of [
    ["draw", { type: "draw", amount: 1, target: "EACH_PLAYER" }, "draw", {}],
    ["gain-lore", { type: "gain-lore", amount: 1, target: "EACH_PLAYER" }, "gain-lore", {}],
    [
      "lose-lore",
      { type: "lose-lore", amount: 1, target: "EACH_PLAYER" },
      "lose-lore",
      { lore: 3 },
    ],
    ["mill", { type: "mill", amount: 1, target: "EACH_PLAYER" }, "discard", {}],
    [
      "gain-ink-drop",
      { type: "gain-ink-drop", amount: 1, target: "EACH_PLAYER" },
      "ink-drop-gained",
      {},
    ],
  ] as const) {
    it(`${label}: player two active queues their trigger first`, () => {
      const order = bagControllersWhenPlayerTwoActs(effect, event, extras);
      expect(order).toEqual([PLAYER_TWO, PLAYER_ONE]);
    });
  }
});

describe("plural opponent targets act active player first (CR 6.7.6)", () => {
  for (const target of ["EACH_OPPONENT", "OPPONENTS"] as const) {
    it(`${target}: with player three controlling and player two active, player two goes first`, () => {
      const third = "player_three";
      const source = createMockItem({
        id: `active-first-${target}-source`,
        name: "Opponent Draw Punisher",
        cost: 0,
        abilities: [
          {
            type: "triggered",
            trigger: { event: "draw", on: "OPPONENT", timing: "whenever" },
            effect: { type: "gain-lore", amount: 1, target },
          },
        ],
      });
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [watcher(`active-first-${target}-w1`, "gain-lore")], deck: 5 },
        { play: [watcher(`active-first-${target}-w2`, "gain-lore")], deck: 5 },
        { additionalPlayers: { [third]: { play: [source], deck: 5 } } },
      );
      expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // Player two (active) draws; player three's trigger gives each opponent lore.
      const own = g.asLorcanaPlayer(third).getBagEffects();
      expect(own).toHaveLength(1);
      expect(g.asLorcanaPlayer(third).resolveBag(own[0]!.id)).toBeSuccessfulCommand();
      const order = g
        .asLorcanaPlayer(third)
        .getBagEffects()
        .map((entry) => entry.controllerId);
      expect(order).toEqual([PLAYER_TWO, PLAYER_ONE]);
    });
  }
});
