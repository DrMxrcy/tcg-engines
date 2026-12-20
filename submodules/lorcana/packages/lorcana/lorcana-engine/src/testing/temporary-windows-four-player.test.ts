// CR 3.2.1.3: "until the start of your next turn" ends when the controller's
// next turn begins. With four players that is a full round of turns away, not
// the next turn. Floating triggered abilities, cost reductions and
// play-from-discard / play-from-under permissions use the same seat-distance
// window as the other temporary effects.

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from ".";

const p1 = "player_one" as PlayerId;
const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;

const watch = createMockAction({
  id: "temporary-windows-watch",
  name: "Watch",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "create-triggered-ability",
        ability: {
          trigger: { event: "quest", on: "OPPONENT_CHARACTERS", timing: "whenever" },
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        },
        lifecycle: { kind: "floating", duration: "until-start-of-next-turn" },
      },
    },
  ],
});
const discount = createMockAction({
  id: "temporary-windows-discount",
  name: "Discount",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: { type: "cost-reduction", amount: 1, duration: "until-start-of-next-turn" },
    },
  ],
});
const recall = createMockAction({
  id: "temporary-windows-recall",
  name: "Recall",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: { type: "enable-play-from-discard", duration: "until-start-of-next-turn" },
    },
  ],
});
const unearth = createMockAction({
  id: "temporary-windows-unearth",
  name: "Unearth",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: { type: "enable-play-from-under", duration: "until-start-of-next-turn" },
    },
  ],
});
const questerThree = createMockCharacter({
  id: "temporary-windows-p3",
  name: "Quester Three",
  cost: 1,
  lore: 1,
});

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [watch, discount, recall, unearth], deck: 8 },
    { deck: 8 },
    {
      additionalPlayers: {
        [third]: { play: [{ card: questerThree, isDrying: false }], deck: 8 },
        [fourth]: { deck: 8 },
      },
    },
  );
}

function getG(g: ReturnType<typeof setup>): any {
  return (g.asServer().getState() as any).G;
}

// Created on turn 1 by player one: it lasts until player one's turn 5 begins.
const UNTIL_START_OF_NEXT_TURN_EXPIRY = 4;

describe('"until the start of your next turn" temporary windows with four players', () => {
  it("a floating triggered ability still fires during a later opponent's turn", () => {
    const g = setup();
    expect(g.asPlayerOne().playCard(watch)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).quest(questerThree)).toBeSuccessfulCommand();
    // Player one's trigger waits in the bag until its controller resolves it.
    const bagId = getG(g).triggeredAbilities.bag.items[0]?.id;
    expect(g.asPlayerOne().resolveBag(bagId)).toBeSuccessfulCommand();
    expect(g.asServer().getLore(p1)).toBe(1);
  });

  it("a cost reduction lasts a full round of turns", () => {
    const g = setup();
    expect(g.asPlayerOne().playCard(discount)).toBeSuccessfulCommand();
    const reductions = getG(g).turnMetadata.pendingCostReductionsByPlayer[p1];
    expect(reductions.at(-1).expiresAtTurn).toBe(UNTIL_START_OF_NEXT_TURN_EXPIRY);
  });

  it("a play-from-discard permission lasts a full round of turns", () => {
    const g = setup();
    expect(g.asPlayerOne().playCard(recall)).toBeSuccessfulCommand();
    const permissions = getG(g).playFromDiscardPermissions.permissionsByPlayer[p1];
    expect(permissions.at(-1).expiresAtTurn).toBe(UNTIL_START_OF_NEXT_TURN_EXPIRY);
  });

  it("a play-from-under permission lasts a full round of turns", () => {
    const g = setup();
    expect(g.asPlayerOne().playCard(unearth)).toBeSuccessfulCommand();
    const permissions = getG(g).playFromUnderPermissions.permissionsByPlayer[p1];
    expect(permissions.at(-1).expiresAtTurn).toBe(UNTIL_START_OF_NEXT_TURN_EXPIRY);
  });
});
