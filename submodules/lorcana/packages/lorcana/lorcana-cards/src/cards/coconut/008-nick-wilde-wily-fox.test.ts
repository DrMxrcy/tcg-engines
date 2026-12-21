// Coconut Nick Wilde - Wily Fox (Beta): "You can have up to 4 copies of an item
// card named Pawpsicle in your deck. Once during your turn, you may banish 4 of
// your items. If you do, gain 4 lore." Used like an activated ability (ruling
// Q15); with fewer than 4 items it can't be done, so no lore (CR 6.1.5.1, Q11).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { nickWildeWilyFoxCoconut } from "./008-nick-wilde-wily-fox";

const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    {
      additionalPlayers: { [P3]: { deck: 10, ...p3 } },
    },
  );
}

function coconutOf(game: LorcanaMultiplayerTestEngine, playerId: string) {
  const state = game.getAuthoritativeState() as unknown as {
    ctx: { zones: { private: { zoneCards: Record<string, string[] | undefined> } } };
  };
  const [id] = state.ctx.zones.private.zoneCards[`command:${playerId}`] ?? [];
  expect(id).toBeDefined();
  return id!;
}

const nick = coconutEngineCard(nickWildeWilyFoxCoconut);
const pawpsicle = createMockItem({ id: "coco-nick-pawpsicle", name: "Pawpsicle", cost: 1 });

describe("Coconut: Nick Wilde - Wily Fox", () => {
  it("allows 4 copies of Pawpsicle besides the linked card (deck input)", () => {
    expect(nickWildeWilyFoxCoconut.fourCopyCardNames).toEqual([
      "Nick Wilde - Wily Fox",
      "Pawpsicle",
    ]);
  });

  it("banish 4 of your items: gain 4 lore, once a turn", () => {
    const game = threePlayers({
      coconut: nick,
      play: [pawpsicle, pawpsicle, pawpsicle, pawpsicle, pawpsicle],
    });
    const coconut = coconutOf(game, PLAYER_ONE);
    const items = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const banished = items.slice(0, 4);
    expect(
      game
        .asPlayerOne()
        .activateAbility(coconut, { abilityIndex: 0, costs: { banishItems: banished } }),
    ).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_ONE)).toBe(4);
    expect(game.getCardInstanceIdsInZone("play", PLAYER_ONE)).toEqual([items[4]!]);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(4);

    const again = game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 });
    expect(again.success).toBe(false);
    expect(game.getLore(PLAYER_ONE)).toBe(4);
  });

  it("with 3 items: nothing is banished and no lore is gained", () => {
    const game = threePlayers({ coconut: nick, play: [pawpsicle, pawpsicle, pawpsicle] });
    const items = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const result = game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), {
      abilityIndex: 0,
      costs: { banishItems: items },
    });
    expect(result.success).toBe(false);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
    expect(game.getCardInstanceIdsInZone("play", PLAYER_ONE)).toHaveLength(3);
  });

  it("an opponent's Nick Wilde can't be used by you", () => {
    const game = threePlayers(
      { play: [pawpsicle, pawpsicle, pawpsicle, pawpsicle] },
      { coconut: nick },
    );
    const items = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const result = game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_TWO), {
      abilityIndex: 0,
      costs: { banishItems: items },
    });
    expect(result.success).toBe(false);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
    expect(game.getCardInstanceIdsInZone("play", PLAYER_ONE)).toHaveLength(4);
  });
});
