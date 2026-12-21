// Coconut Merida - Wisp Conjurer (Beta 2): "Once during your turn, you may have
// the next character you play this turn enter play exerted. Whenever a character
// of yours enters play exerted, you may pay 1 {I} to gain 1 lore." The first
// ability is used like an activated ability (ruling Q15).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { meridaWispConjurerCoconut } from "./028-merida-wisp-conjurer";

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

const merida = coconutEngineCard(meridaWispConjurerCoconut);

const first = createMockCharacter({ id: "coco-merida-first", name: "First", cost: 1 });
const second = createMockCharacter({ id: "coco-merida-second", name: "Second", cost: 1 });

function resolveBag(
  game: LorcanaMultiplayerTestEngine,
  opts: { resolveOptional?: boolean; targets?: unknown[] } = {},
) {
  for (let i = 0; i < 10; i += 1) {
    const [bagEffect] = game.asServer().getBagEffects();
    if (!bagEffect) return;
    const client = game.asLorcanaPlayer(bagEffect.controllerId);
    expect(client.resolveBag(bagEffect.id, opts as never)).toBeSuccessfulCommand();
  }
}

describe("Coconut: Merida - Wisp Conjurer", () => {
  it("the next character you play enters exerted; pay 1 {I} to gain 1 lore; the one after enters ready", () => {
    const game = threePlayers({ coconut: merida, hand: [first, second], inkwell: 4 });
    const coconut = coconutOf(game, PLAYER_ONE);
    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    resolveBag(game, { resolveOptional: true });
    expect(game.asPlayerOne().isExerted(first)).toBe(true);
    expect(game.getLore(PLAYER_ONE)).toBe(1);
    expect(game.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(2);

    expect(game.asPlayerOne().playCard(second)).toBeSuccessfulCommand();
    resolveBag(game, { resolveOptional: true });
    expect(game.asPlayerOne().isExerted(second)).toBe(false);
    expect(game.getLore(PLAYER_ONE)).toBe(1);
    expect(game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }).success).toBe(false);
  });

  it("without using it, a character enters ready and gives no lore", () => {
    const game = threePlayers({ coconut: merida, hand: [first], inkwell: 4 });
    expect(game.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    expect(game.asServer().getBagEffects()).toHaveLength(0);
    expect(game.asPlayerOne().isExerted(first)).toBe(false);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });

  it("an opponent's Merida neither exerts your character nor gives you lore", () => {
    const game = threePlayers({ hand: [first], inkwell: 4 }, { coconut: merida });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_TWO), { abilityIndex: 0 }).success,
    ).toBe(false);
    expect(game.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    expect(game.asServer().getBagEffects()).toHaveLength(0);
    expect(game.asPlayerOne().isExerted(first)).toBe(false);
  });
});
