// Coconut The Vine - Towering Stalk (Beta 2): "Once during your turn, for each
// Floodborn character you have in play, you may pay 1 {I} less for the next Floodborn character you
// play this turn.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { theVineToweringStalkCoconut } from "./024-the-vine-towering-stalk";

const vine = coconutEngineCard(theVineToweringStalkCoconut);
const P3 = "player_three";

function floodborn(id: string, cost: number) {
  return createMockCharacter({
    id,
    name: `Floodborn ${id}`,
    cost,
    classifications: ["Floodborn", "Hero"],
  });
}
const floodA = floodborn("coco-vine-flood-a", 1);
const floodB = floodborn("coco-vine-flood-b", 1);
const floodFour = floodborn("coco-vine-flood-4", 4);
const floodFourAgain = floodborn("coco-vine-flood-4b", 4);
const storybornTwo = createMockCharacter({ id: "coco-vine-story", name: "Storyborn", cost: 2 });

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

describe("Coconut: The Vine - Towering Stalk", () => {
  it("with 2 Floodborn characters in play, the next Floodborn character costs 2 {I} less", () => {
    const game = threePlayers({
      coconut: vine,
      play: [floodA, floodB],
      hand: [floodFour, floodFourAgain],
      inkwell: 6,
    });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(floodFour)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(2);
    // The discount is for the next one only.
    expect(game.asPlayerOne().playCard(floodFourAgain)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(6);
  });

  it("a character that is not Floodborn pays full cost and leaves the discount", () => {
    const game = threePlayers({
      coconut: vine,
      play: [floodA, floodB],
      hand: [storybornTwo, floodFour],
      inkwell: 4,
    });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(storybornTwo)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(2);
    expect(game.asPlayerOne().playCard(floodFour)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(4);
  });

  it("once per turn", () => {
    const game = threePlayers({ coconut: vine, play: [floodA], hand: [floodFour], inkwell: 3 });
    const coconutId = coconutOf(game, PLAYER_ONE);
    expect(
      game.asPlayerOne().activateAbility(coconutId, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().activateAbility(coconutId, { abilityIndex: 0 }),
    ).not.toBeSuccessfulCommand();
  });

  it("you cannot use an opponent's Vine", () => {
    const game = threePlayers(
      { play: [floodA, floodB], hand: [floodFour], inkwell: 2 },
      { coconut: vine },
    );
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_TWO), { abilityIndex: 0 }),
    ).not.toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(floodFour)).not.toBeSuccessfulCommand();
  });
});
