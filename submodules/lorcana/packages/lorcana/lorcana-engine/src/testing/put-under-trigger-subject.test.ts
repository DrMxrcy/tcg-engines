// "put that card from your discard under one of your items named ..." (The Black
// Cauldron Coconut): put-under with source "trigger-subject" and an item target.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
} from "./index";

const P3 = "player_three";

const pot = createMockItem({ id: "put-under-subject-pot", name: "Pot", cost: 1 });
const keeper = createMockCharacter({
  id: "put-under-subject-keeper",
  name: "Keeper",
  cost: 1,
  strength: 0,
  willpower: 9,
  abilities: [
    {
      type: "triggered",
      id: "put-under-subject-keeper-1",
      text: "Whenever one of your characters is banished, put that card from your discard under one of your items named Pot faceup.",
      trigger: { event: "banish", on: "YOUR_CHARACTERS", timing: "whenever" },
      effect: {
        type: "put-under",
        source: "trigger-subject",
        under: {
          selector: "chosen",
          count: 1,
          owner: "you",
          zones: ["play"],
          cardTypes: ["item"],
          filter: [{ type: "has-name", name: "Pot" }],
        },
        faceup: true,
      },
    },
  ],
});
const fodder = createMockCharacter({
  id: "put-under-subject-fodder",
  name: "Fodder",
  cost: 1,
  strength: 1,
  willpower: 1,
});
const wall = createMockCharacter({
  id: "put-under-subject-wall",
  name: "Wall",
  cost: 5,
  strength: 5,
  willpower: 5,
});

describe('put-under from "trigger-subject"', () => {
  it("puts the banished character from its owner's discard under the chosen item, faceup", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: 10,
        play: [pot, { card: keeper, isDrying: false }, { card: fodder, isDrying: false }],
      },
      { deck: 10 },
      { additionalPlayers: { [P3]: { deck: 10, play: [{ card: wall, exerted: true }] } } },
    );
    const [potId, , fodderId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [wallId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(fodder, wallId!)).toBeSuccessfulCommand();
    const p1 = game.asPlayerOne();
    const result = p1.getBagEffects().some((bag) => bag.controllerId === PLAYER_ONE)
      ? p1.resolveNextBag({ targets: [potId!] })
      : p1.resolveNextPending({ targets: [potId!] });
    expect(result).toBeSuccessfulCommand();
    expect(game.getCardsUnder(pot)).toEqual([fodderId!]);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).not.toContain(fodderId!);
    expect(
      game.getAuthoritativeState().ctx.zones.private.cardMeta[fodderId!]?.publicFaceState,
    ).toBe("faceUp");
  });
});
