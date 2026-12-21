// Coconut Winnie the Pooh - Hunny Wizard (Beta): "Whenever you play a
// character without an ability, you may pay 1 {I} to draw a card.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { winnieThePoohHunnyWizardCoconut } from "./003-winnie-the-pooh-hunny-wizard";

const winnie = coconutEngineCard(winnieThePoohHunnyWizardCoconut);
const P3 = "player_three";

const vanilla = createMockCharacter({ id: "coco-winnie-vanilla", name: "Vanilla", cost: 1 });
const evasive = createMockCharacter({
  id: "coco-winnie-evasive",
  name: "Keyword Only",
  cost: 1,
  abilities: [{ type: "keyword", keyword: "Evasive" }],
});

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

function inkSpent(game: LorcanaMultiplayerTestEngine): number {
  return game
    .getCardInstanceIdsInZone("inkwell", PLAYER_ONE)
    .filter((cardId) => game.isExertedByInstance(cardId)).length;
}

describe("Coconut: Winnie the Pooh - Hunny Wizard", () => {
  it("you play a character without an ability: pay 1 {I} to draw a card", () => {
    const game = threePlayers({ coconut: winnie, hand: [vanilla], inkwell: 2 });
    expect(game.asPlayerOne().playCard(vanilla)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(coconutOf(game, PLAYER_ONE), {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
    expect(inkSpent(game)).toBe(2);
  });

  it("declining keeps the ink and draws nothing", () => {
    const game = threePlayers({ coconut: winnie, hand: [vanilla], inkwell: 2 });
    expect(game.asPlayerOne().playCard(vanilla)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(coconutOf(game, PLAYER_ONE), {
        resolveOptional: false,
      }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
    expect(inkSpent(game)).toBe(1);
  });

  it("a character with a keyword has an ability: nothing happens", () => {
    const game = threePlayers({ coconut: winnie, hand: [evasive], inkwell: 2 });
    expect(game.asPlayerOne().playCard(evasive)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
  });

  it("an opponent's Winnie the Pooh does not trigger on your character", () => {
    const game = threePlayers({ hand: [vanilla], inkwell: 2 }, { coconut: winnie });
    expect(game.asPlayerOne().playCard(vanilla)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(0);
  });
});
