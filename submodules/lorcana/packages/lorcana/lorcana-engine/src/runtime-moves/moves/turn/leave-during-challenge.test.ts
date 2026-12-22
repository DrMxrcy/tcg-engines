// CR 9.2.3: a player who leaves a multiplayer game takes their cards and their
// unresolved triggers with them; the challenge being resolved goes on without them,
// or ends when the attacking player is the one who left.

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../../../testing";

const P3 = "player_three" as PlayerId;

const bully = createMockCharacter({
  id: "leave-challenge-bully",
  name: "Bully",
  cost: 3,
  strength: 3,
  willpower: 9,
  abilities: [
    {
      id: "leave-challenge-bully-1",
      type: "triggered",
      trigger: { event: "challenge", on: "SELF", timing: "whenever" },
      effect: {
        type: "banish",
        target: {
          selector: "chosen",
          count: 1,
          owner: "any",
          zones: ["play"],
          cardTypes: ["character"],
        },
      },
    } as never,
  ],
});
const mourner = createMockCharacter({
  id: "leave-challenge-mourner",
  name: "Mourner",
  cost: 2,
  strength: 1,
  willpower: 2,
  abilities: [
    {
      id: "leave-challenge-mourner-1",
      type: "triggered",
      trigger: { event: "banish", on: "SELF", timing: "when" },
      effect: { type: "optional", effect: { type: "draw", amount: 1, target: "CONTROLLER" } },
    } as never,
  ],
});
const wall = createMockCharacter({
  id: "leave-challenge-wall",
  name: "Wall",
  cost: 5,
  strength: 5,
  willpower: 9,
});

/** P1's Bully challenges P3's Wall and banishes P2's Mourner, whose trigger now waits in the bag. */
function challengeWaitingOnPlayerTwo() {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, play: [{ card: bully, isDrying: false }] },
    { deck: 10, play: [{ card: mourner, isDrying: false }] },
    {
      additionalPlayers: {
        [P3]: { deck: 10, play: [{ card: wall, isDrying: false, exerted: true }] },
      },
    },
  );
  const [bullyId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
  const [mournerId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
  const [wallId] = game.getCardInstanceIdsInZone("play", P3);
  expect(game.asPlayerOne().challenge(bullyId!, wallId!)).toBeSuccessfulCommand();
  expect(game.asPlayerOne().resolveNextBag({ targets: [mournerId!] })).toBeSuccessfulCommand();
  expect(game.getAuthoritativeState().G.challengeState?.stage).toBe("declaration");
  expect(game.asPlayerTwo().getBagEffects()).toHaveLength(1);
  return { game, bullyId: bullyId!, wallId: wallId! };
}

describe("a player leaves while a challenge is being resolved", () => {
  it("the challenge it was waiting on them for goes on at once", () => {
    const { game, bullyId, wallId } = challengeWaitingOnPlayerTwo();

    expect(game.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();

    expect(game.getAuthoritativeState().G.challengeState).toBeUndefined();
    expect(game.asServer().getDamage(wallId)).toBe(3);
    expect(game.asServer().getDamage(bullyId)).toBe(5);
    expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.getBoard("authoritative").turnPlayer).toBe(P3);
  });

  it("the attacking player leaves: the challenge ends with no damage", () => {
    const { game, wallId } = challengeWaitingOnPlayerTwo();

    expect(game.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();

    expect(game.getAuthoritativeState().G.challengeState).toBeUndefined();
    expect(game.asPlayerTwo().resolveNextBag({ resolveOptional: true })).toBeSuccessfulCommand();
    expect(game.asServer().getDamage(wallId)).toBe(0);
    expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asServer().getDamage(wallId)).toBe(0);
  });

  it("the challenged player leaves: the challenge ends once the bag is empty", () => {
    const { game, bullyId } = challengeWaitingOnPlayerTwo();

    expect(game.asLorcanaPlayer(P3).concede(P3)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().resolveNextBag({ resolveOptional: false })).toBeSuccessfulCommand();

    expect(game.getAuthoritativeState().G.challengeState).toBeUndefined();
    expect(game.asServer().getDamage(bullyId)).toBe(0);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
  });
});
