// Coconut John Silver - Greedy Treasure Seeker (Beta 2.1): "Once during your turn,
// whenever a character quests while at a location, you may discard your hand. If you do, draw cards
// equal to that character's {L}.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { johnSilverGreedyTreasureSeekerCoconut } from "./013-john-silver-greedy-treasure-seeker";

const silver = coconutEngineCard(johnSilverGreedyTreasureSeekerCoconut);
const P3 = "player_three";

const harbor = createMockLocation({ id: "coco-silver-harbor", name: "Harbor", cost: 1 });
const loreThree = createMockCharacter({
  id: "coco-silver-lore3",
  name: "Lore Three",
  cost: 1,
  lore: 3,
});
const loreOne = createMockCharacter({
  id: "coco-silver-lore1",
  name: "Lore One",
  cost: 1,
  lore: 1,
});
const handCard = createMockCharacter({ id: "coco-silver-hand", name: "Hand Card", cost: 1 });

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

/** The Coconut's card instance in its player's `command` zone. */
function coconutOf(game: LorcanaMultiplayerTestEngine, playerId: string): string {
  const state = game.getAuthoritativeState() as unknown as {
    ctx: { zones: { private: { zoneCards: Record<string, readonly string[] | undefined> } } };
  };
  const [coconutId] = state.ctx.zones.private.zoneCards[`command:${playerId}`] ?? [];
  expect(coconutId).toBeDefined();
  return coconutId!;
}

function silverGame(seat: "mine" | "theirs" = "mine") {
  const board = {
    play: [harbor, { card: loreThree, atLocation: harbor }, { card: loreOne, atLocation: harbor }],
    hand: [handCard, handCard],
  };
  return seat === "mine"
    ? threePlayers({ coconut: silver, ...board })
    : threePlayers(board, { coconut: silver });
}

describe("Coconut: John Silver - Greedy Treasure Seeker", () => {
  it("a character quests at a location: discard your hand, draw cards equal to its {L}", () => {
    const game = silverGame();
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(coconutOf(game, PLAYER_ONE), {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(2);
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(3);
  });

  it("once during your turn: the second quest at a location does not trigger it", () => {
    const game = silverGame();
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(coconutOf(game, PLAYER_ONE), {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(loreOne)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });

  it("declining keeps the hand", () => {
    const game = silverGame();
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(coconutOf(game, PLAYER_ONE), {
        resolveOptional: false,
      }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(0);
  });

  it("a character that is not at a location does not trigger it", () => {
    const game = threePlayers({ coconut: silver, play: [harbor, loreThree], hand: [handCard] });
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });

  it("an opponent's John Silver does not trigger on your quest", () => {
    const game = silverGame("theirs");
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(game.asPlayerTwo().getPendingEffects()).toHaveLength(0);
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(0);
  });
});
