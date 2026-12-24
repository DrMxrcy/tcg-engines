// Coconut Ursula - Deceiver of All (Beta): "Your characters count as
// having +1 cost for singing songs. Your characters named Ursula count as having +2 cost instead.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { ursulaDeceiverOfAllCoconut } from "./005-ursula-deceiver-of-all";

const ursula = coconutEngineCard(ursulaDeceiverOfAllCoconut);
const P3 = "player_three";

const singer = createMockCharacter({ id: "coco-ursula-singer", name: "Singer", cost: 2 });
const namedUrsula = createMockCharacter({
  id: "coco-ursula-named",
  name: "Ursula",
  version: "Test Witch",
  cost: 2,
});
const songThree = createMockSong({
  id: "coco-ursula-song3",
  name: "Song Three",
  cost: 3,
  text: "Test song.",
});
const songFour = createMockSong({
  id: "coco-ursula-song4",
  name: "Song Four",
  cost: 4,
  text: "Test song.",
});

const songFive = createMockSong({
  id: "coco-ursula-song5",
  name: "Song Five",
  cost: 5,
  text: "Test song.",
});

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

describe("Coconut: Ursula - Deceiver of All", () => {
  it("a cost 2 character of yours counts as cost 3 and sings a cost 3 song", () => {
    const game = threePlayers({
      coconut: ursula,
      hand: [songThree],
      play: [{ card: singer, isDrying: false }],
    });
    expect(game.asPlayerOne().singSong(songThree, singer)).toBeSuccessfulCommand();
  });

  it("a cost 2 character named Ursula counts as cost 4; one not named Ursula does not", () => {
    const named = threePlayers({
      coconut: ursula,
      hand: [songFour],
      play: [{ card: namedUrsula, isDrying: false }],
    });
    expect(named.asPlayerOne().singSong(songFour, namedUrsula)).toBeSuccessfulCommand();

    const other = threePlayers({
      coconut: ursula,
      hand: [songFour],
      play: [{ card: singer, isDrying: false }],
    });
    expect(other.asPlayerOne().singSong(songFour, singer)).not.toBeSuccessfulCommand();
  });

  it("an opponent's Ursula does not raise your character's cost for singing", () => {
    const game = threePlayers(
      { hand: [songThree], play: [{ card: singer, isDrying: false }] },
      { coconut: ursula },
    );
    expect(game.asPlayerOne().singSong(songThree, singer)).not.toBeSuccessfulCommand();
  });

  it("the +2 is the limit: your Ursula of cost 2 can't sing a cost 5 song", () => {
    const game = threePlayers({
      coconut: ursula,
      hand: [songFive],
      play: [{ card: namedUrsula, isDrying: false }],
    });
    expect(game.asPlayerOne().singSong(songFive, namedUrsula)).not.toBeSuccessfulCommand();
  });
});
