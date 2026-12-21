// Coconut Ariel - Spectacular Singer (Beta): "Whenever a Princess character of yours
// sings a song, gain lore equal to her {L}.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { arielSpectacularSingerCoconut } from "./002-ariel-spectacular-singer";

const ariel = coconutEngineCard(arielSpectacularSingerCoconut);
const P3 = "player_three";

const princess = createMockCharacter({
  id: "coco-ariel-princess",
  name: "Princess",
  cost: 4,
  lore: 3,
  classifications: ["Storyborn", "Princess"],
});
const plain = createMockCharacter({
  id: "coco-ariel-plain",
  name: "Plain",
  cost: 4,
  lore: 2,
  classifications: ["Storyborn", "Hero"],
});
const song = createMockSong({ id: "coco-ariel-song", name: "Song", cost: 3, text: "Test song." });

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10, ...p1 }, p2, {
    additionalPlayers: { [P3]: { deck: 10 } },
  });
}

function resolveBag(game: LorcanaMultiplayerTestEngine) {
  while (game.asPlayerOne().getBagEffects().length > 0) {
    expect(game.asPlayerOne().resolveNextBag()).toBeSuccessfulCommand();
  }
}

describe("Coconut: Ariel - Spectacular Singer", () => {
  it("a Princess of yours sings a song: gain lore equal to her {L}", () => {
    const game = threePlayers({
      coconut: ariel,
      hand: [song],
      play: [{ card: princess, isDrying: false }],
    });
    expect(game.asPlayerOne().singSong(song, princess)).toBeSuccessfulCommand();
    resolveBag(game);
    expect(game.getLore(PLAYER_ONE)).toBe(3);
  });

  it("a character that is not a Princess sings: nothing happens", () => {
    const game = threePlayers({
      coconut: ariel,
      hand: [song],
      play: [{ card: plain, isDrying: false }],
    });
    expect(game.asPlayerOne().singSong(song, plain)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });

  it("an opponent's Ariel does not trigger on your Princess", () => {
    const game = threePlayers(
      { hand: [song], play: [{ card: princess, isDrying: false }] },
      { coconut: ariel, deck: 10 },
    );
    expect(game.asPlayerOne().singSong(song, princess)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
    expect(game.getLore(PLAYER_TWO)).toBe(0);
  });
});
