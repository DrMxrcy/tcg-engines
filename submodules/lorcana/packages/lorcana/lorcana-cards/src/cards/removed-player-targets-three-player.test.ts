// Plan 200. A player who loses a multiplayer game leaves it immediately (CR 9.2.3):
// they are no longer an opponent (CR 1.3.5.2) and no longer a player an effect
// can pick. With player two gone from a three-player game, an effect on "an
// opponent" reaches player three and a "chosen player" prompt does not offer
// player two.
//
// The printed effects are played as actions, as in each-opponent-three-player.test.ts,
// so the test isolates who the effect can reach from the card's own costs.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
} from "@tcg/lorcana-engine/testing";
import { lefouCakeThief } from "./008/characters/138-lefou-cake-thief";
import { secondStarToTheRight } from "./004/actions/061-second-star-to-the-right";

const P1 = PLAYER_ONE;
const P2 = PLAYER_TWO;
const P3 = "player_three";

type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];
type CardLike = { id: string; name: string; abilities?: readonly unknown[] };
type EffectNode = Record<string, unknown>;

function threePlayers(p1: Fixture, p2: Fixture, p3: Fixture) {
  return LorcanaMultiplayerTestEngine.createWithFixture(p1, p2, {
    additionalPlayers: { [P3]: p3 },
  });
}

function findEffect(card: CardLike, pick: (node: EffectNode) => boolean): EffectNode {
  const queue: unknown[] = [...(card.abilities ?? [])];
  while (queue.length > 0) {
    const value = queue.shift();
    if (Array.isArray(value)) {
      queue.push(...value);
    } else if (value && typeof value === "object") {
      const node = value as EffectNode;
      if (pick(node)) return node;
      queue.push(...Object.values(node));
    }
  }
  throw new Error(`${card.name}: no matching effect`);
}

function asAction(card: CardLike, effect: EffectNode) {
  return createMockAction({
    id: `${card.id}-removed-3p`,
    name: `${card.name} (3p)`,
    cost: 0,
    abilities: [{ type: "action", effect }],
  } as unknown as Parameters<typeof createMockAction>[0]);
}

describe("a player who left the game is not a player target (CR 9.2.3)", () => {
  it("LeFou - Cake Thief: the opponent who loses lore is the one still in the game", () => {
    const action = asAction(
      lefouCakeThief,
      findEffect(lefouCakeThief, (node) => node.type === "lose-lore" && node.target === "OPPONENT"),
    );
    const g = threePlayers({ hand: [action], deck: 3 }, { deck: 3, lore: 3 }, { deck: 3, lore: 3 });
    expect(g.asLorcanaPlayer(P2).concede(P2 as never)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    expect(g.getLore(P3)).toBe(2);
    expect(g.getLore(P2)).toBe(3);
  });

  it("Second Star to the Right: the chosen-player prompt offers only players still in the game", () => {
    const action = asAction(
      secondStarToTheRight,
      findEffect(secondStarToTheRight, (node) => node.type === "draw"),
    );
    const g = threePlayers({ hand: [action], deck: 6 }, { deck: 6 }, { deck: 6 });
    expect(g.asLorcanaPlayer(P2).concede(P2 as never)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const prompt = g
      .asPlayerOne()
      .getPendingEffects()
      .find((entry) => entry.selectionContext?.chooserId === P1)?.selectionContext;
    if (prompt?.kind !== "target-selection") throw new Error("expected a chosen-player prompt");
    expect(prompt.playerCandidateIds.map(String)).toEqual([P1, P3]);
    expect(
      g
        .asPlayerOne()
        .resolveNextPending({ targets: prompt.playerCandidateIds.filter((id) => id === P3) }),
    ).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", P3)).toHaveLength(5);
  });
});
