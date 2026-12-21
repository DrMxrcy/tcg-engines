// Coconut Woody & Buzz Lightyear - Best Buddies (Beta 2): "Once during your turn,
// you may pay 1 {I} less for the next Toy character you play this turn. If you do
// and you have a character named Woody and a character named Buzz Lightyear in
// play, draw a card." Used like an activated ability (ruling Q15).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { woodyBuzzLightyearBestBuddiesCoconut } from "./019-woody-buzz-lightyear-best-buddies";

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

const bestBuddies = coconutEngineCard(woodyBuzzLightyearBestBuddiesCoconut);

const woody = createMockCharacter({
  id: "coco-wb-woody",
  name: "Woody",
  cost: 3,
  classifications: ["Storyborn", "Hero", "Toy"],
});
const buzz = createMockCharacter({
  id: "coco-wb-buzz",
  name: "Buzz Lightyear",
  cost: 3,
  classifications: ["Storyborn", "Hero", "Toy"],
});
const toy = createMockCharacter({
  id: "coco-wb-toy",
  name: "Toy",
  cost: 3,
  classifications: ["Storyborn", "Ally", "Toy"],
});
const notToy = createMockCharacter({ id: "coco-wb-not-toy", name: "Not Toy", cost: 3 });

describe("Coconut: Woody & Buzz Lightyear - Best Buddies", () => {
  it("with Woody and Buzz Lightyear in play: draw a card, and the next Toy character costs 1 less", () => {
    const game = threePlayers({
      coconut: bestBuddies,
      hand: [toy],
      play: [woody, buzz],
      inkwell: 2,
    });
    const coconut = coconutOf(game, PLAYER_ONE);
    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);
    expect(game.asPlayerOne().playCard(toy)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardZone(toy)).toBe("play");
    expect(game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }).success).toBe(false);
  });

  it("without Buzz Lightyear: no card, but the discount still applies", () => {
    const game = threePlayers({ coconut: bestBuddies, hand: [toy], play: [woody], inkwell: 2 });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
    expect(game.asPlayerOne().playCard(toy)).toBeSuccessfulCommand();
  });

  it("a character that is not a Toy gets no discount", () => {
    const game = threePlayers({ coconut: bestBuddies, hand: [notToy], inkwell: 2 });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(notToy).success).toBe(false);
    expect(game.asPlayerOne().getCardZone(notToy)).toBe("hand");
  });

  it("an opponent's Best Buddies gives you nothing", () => {
    const game = threePlayers(
      { hand: [toy], play: [woody, buzz], inkwell: 2 },
      { coconut: bestBuddies },
    );
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_TWO), { abilityIndex: 0 }).success,
    ).toBe(false);
    expect(game.asPlayerOne().playCard(toy).success).toBe(false);
  });
});
