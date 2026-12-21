// Coconut Snow White - Merry as the Morning (Beta 1.1): "Once per game during your
// turn, you may reveal your hand. If you have a Snow White and 7 or more Seven
// Dwarfs character cards with different names among the cards in your hand, in
// your discard, and in play, this [Coconut] gains "Your characters get +2 {L}.""
// Ruling Q5 (plan 152): the Coconut keeps the gained ability for the rest of the
// game, so it covers characters played later. Ruling Q3: once per game.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { snowWhiteMerryAsTheMorningCoconut } from "./009-snow-white-merry-as-the-morning";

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

const snowWhiteCoconut = coconutEngineCard(snowWhiteMerryAsTheMorningCoconut);

const snowWhite = createMockCharacter({
  id: "coco-sw-snow-white",
  name: "Snow White",
  cost: 1,
  lore: 1,
  classifications: ["Storyborn", "Hero", "Princess"],
});
const dwarfNames = ["Doc", "Grumpy", "Happy", "Sleepy", "Bashful", "Sneezy", "Dopey"];
const dwarfs = dwarfNames.map((name) =>
  createMockCharacter({
    id: `coco-sw-${name.toLowerCase()}`,
    name,
    cost: 1,
    lore: 1,
    classifications: ["Storyborn", "Ally", "Seven Dwarfs"],
  }),
);
const later = createMockCharacter({ id: "coco-sw-later", name: "Later", cost: 1, lore: 1 });
const opposing = createMockCharacter({
  id: "coco-sw-opposing",
  name: "Opposing",
  cost: 1,
  lore: 1,
});

function loreOf(game: LorcanaMultiplayerTestEngine, playerId: string, index = 0): number {
  const id = game.getCardInstanceIdsInZone("play", playerId)[index]!;
  return game.asPlayerOne().getCardLore(id);
}

describe("Coconut: Snow White - Merry as the Morning", () => {
  it("Snow White and 7 differently named Seven Dwarfs across hand, discard and play: your characters get +2 {L} for the rest of the game", () => {
    const game = threePlayers(
      {
        coconut: snowWhiteCoconut,
        hand: [snowWhite, dwarfs[0]!, dwarfs[1]!, later],
        discard: [dwarfs[2]!, dwarfs[3]!],
        play: [
          { card: dwarfs[4]!, isDrying: false },
          { card: dwarfs[5]!, isDrying: false },
          { card: dwarfs[6]!, isDrying: false },
        ],
        inkwell: 1,
      },
      { play: [{ card: opposing, isDrying: false }] },
    );
    const coconut = coconutOf(game, PLAYER_ONE);
    expect(loreOf(game, PLAYER_ONE)).toBe(1);

    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(loreOf(game, PLAYER_ONE)).toBe(3);
    // An opponent's character is not "yours".
    expect(loreOf(game, PLAYER_TWO)).toBe(1);

    // A character played later gets it too (ruling Q5).
    expect(game.asPlayerOne().playCard(later)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardLore(later)).toBe(3);

    // Still on after a full round; and the ability can't be used again (once per game).
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).passTurn()).toBeSuccessfulCommand();
    expect(loreOf(game, PLAYER_ONE)).toBe(3);
    expect(game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }).success).toBe(false);
  });

  it("only 6 different Seven Dwarfs names: nothing is gained, and the use is spent", () => {
    const game = threePlayers({
      coconut: snowWhiteCoconut,
      hand: [snowWhite, dwarfs[0]!, dwarfs[0]!],
      discard: [dwarfs[2]!, dwarfs[3]!],
      play: [
        { card: dwarfs[4]!, isDrying: false },
        { card: dwarfs[5]!, isDrying: false },
        { card: dwarfs[6]!, isDrying: false },
      ],
    });
    const coconut = coconutOf(game, PLAYER_ONE);
    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(loreOf(game, PLAYER_ONE)).toBe(1);
    expect(game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }).success).toBe(false);
  });

  it("7 Seven Dwarfs but no Snow White: nothing is gained", () => {
    const game = threePlayers({
      coconut: snowWhiteCoconut,
      hand: [dwarfs[0]!, dwarfs[1]!],
      discard: [dwarfs[2]!, dwarfs[3]!],
      play: [
        { card: dwarfs[4]!, isDrying: false },
        { card: dwarfs[5]!, isDrying: false },
        { card: dwarfs[6]!, isDrying: false },
      ],
    });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(loreOf(game, PLAYER_ONE)).toBe(1);
  });
});
