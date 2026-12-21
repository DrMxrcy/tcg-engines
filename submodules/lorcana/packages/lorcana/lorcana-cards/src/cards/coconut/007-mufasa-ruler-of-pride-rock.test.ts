// Coconut Mufasa - Ruler of Pride Rock (Beta 1.1): "Once during your turn, you
// may pay 5 {I} to put the top 2 cards of your deck into your inkwell facedown
// and exerted." Used like an activated ability with a 5 {I} cost (ruling Q15).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { mufasaRulerOfPrideRockCoconut } from "./007-mufasa-ruler-of-pride-rock";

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

const mufasa = coconutEngineCard(mufasaRulerOfPrideRockCoconut);
const filler = createMockCharacter({ id: "coco-mufasa-filler", name: "Filler", cost: 1 });

describe("Coconut: Mufasa - Ruler of Pride Rock", () => {
  it("pay 5 {I}: the top 2 cards of your deck go into your inkwell facedown and exerted, once a turn", () => {
    const game = threePlayers({
      coconut: mufasa,
      inkwell: 10,
      deck: [filler, filler, filler, filler],
    });
    const coconut = coconutOf(game, PLAYER_ONE);
    const deckBefore = game.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    // The top of the deck is the end of the zone list.
    const top2 = deckBefore.slice(-2);

    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();

    const inkwell = game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
    expect(inkwell).toHaveLength(12);
    expect(game.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual(deckBefore.slice(0, 2));
    const newInk = inkwell.filter((id) => deckBefore.includes(id));
    expect(newInk).toHaveLength(2);
    expect([...newInk].sort()).toEqual([...top2].sort());
    for (const id of newInk) {
      expect(game.isExertedByInstance(id)).toBe(true);
      expect(game.isCardFaceDown(id, "inkwell", PLAYER_ONE)).toBe(true);
    }
    // 5 paid + 2 new exerted: 5 of the 12 are ready.
    expect(game.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(5);

    expect(game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }).success).toBe(false);
    expect(game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(12);
  });

  it("can't be used with fewer than 5 ready ink", () => {
    const game = threePlayers({ coconut: mufasa, inkwell: 4 });
    const result = game
      .asPlayerOne()
      .activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 });
    expect(result.success).toBe(false);
    expect(game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(4);
    expect(game.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(10);
  });

  it("an opponent's Mufasa can't be used by you", () => {
    const game = threePlayers({ inkwell: 5 }, { coconut: mufasa });
    const result = game
      .asPlayerOne()
      .activateAbility(coconutOf(game, PLAYER_TWO), { abilityIndex: 0 });
    expect(result.success).toBe(false);
    expect(game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(5);
  });
});
