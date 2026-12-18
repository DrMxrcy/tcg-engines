import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { weCouldBeImmortals } from "../actions/162-we-could-be-immortals";
import { naveensUkulele } from "./031-naveens-ukulele";

type TestEngine = ReturnType<typeof LorcanaMultiplayerTestEngine.createWithFixture>;

// Bot planner playCard candidates for a song, by cost mode.
const songCandidates = (
  engine: TestEngine,
  song: Parameters<TestEngine["findCardInstanceId"]>[0],
  mode: "sing" | "singTogether",
) => {
  const songId = engine.findCardInstanceId(song, "hand");
  return engine
    .asPlayerOne()
    .enumerateAutomatedActions()
    .candidates.flatMap((candidate) =>
      candidate.family === "playCard" &&
      candidate.cardId === songId &&
      typeof candidate.cost === "object" &&
      candidate.cost.cost === mode
        ? [candidate.cost]
        : [],
    );
};

// A cost-1 character: singing threshold = 1, cannot sing the cost-4 song unaided.
const singer = createMockCharacter({
  id: "naveens-ukulele-singer",
  name: "Singer",
  cost: 1,
  strength: 1,
  willpower: 2,
});

describe("Naveen's Ukulele", () => {
  it("MAKE IT SING 1: raises chosen character's singing threshold by 3 this turn, enabling them to sing songs they otherwise could not", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 1,
      play: [naveensUkulele, singer],
      hand: [weCouldBeImmortals],
    });

    // Without ukulele the singer (cost 1) cannot sing a cost-4 song.
    expect(
      testEngine.asPlayerOne().singSong(weCouldBeImmortals, singer),
    ).not.toBeSuccessfulCommand();

    // Activate Naveen's Ukulele: pay 1 ink, banish the item, choose the singer.
    expect(
      testEngine.asPlayerOne().activateAbility(naveensUkulele, {
        targets: [singer],
      }),
    ).toBeSuccessfulCommand();

    // Item is banished.
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ discard: 1 });

    // Singer now counts as cost 4 for singing (1 + 3) — can sing the cost-4 song.
    expect(testEngine.asPlayerOne().singSong(weCouldBeImmortals, singer)).toBeSuccessfulCommand();
  });

  it("MAKE IT SING 1: the bonus expires at end of turn and the character cannot sing high-cost songs next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        inkwell: 1,
        play: [naveensUkulele, singer],
        hand: [weCouldBeImmortals],
      },
      { deck: 2 },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(naveensUkulele, {
        targets: [singer],
      }),
    ).toBeSuccessfulCommand();

    // Pass through both players' turns to reach the next turn for player one.
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    // Singer is back to threshold 1 — cannot sing the cost-4 song.
    expect(
      testEngine.asPlayerOne().singSong(weCouldBeImmortals, singer),
    ).not.toBeSuccessfulCommand();
  });
});

describe("Naveen's Ukulele: this-turn boost in play options and the bot planner", () => {
  it("CR 8.11.3: the +3 adds to Singer (cost 1, Singer 2 counts as 5)", () => {
    const singerTwo = createMockCharacter({
      id: "naveens-ukulele-singer-two",
      name: "Singer Two",
      cost: 1,
      abilities: [{ type: "keyword", keyword: "Singer", value: 2, text: "Singer 2" }],
    });
    const fiveSong = createMockSong({
      id: "naveens-ukulele-five-song",
      name: "Five Song",
      cost: 5,
      text: "A test song.",
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 1,
      play: [naveensUkulele, { card: singerTwo, isDrying: false }],
      hand: [fiveSong],
    });

    expect(testEngine.asPlayerOne().singSong(fiveSong, singerTwo).success).toBe(false);
    expect(
      testEngine.asPlayerOne().activateAbility(naveensUkulele, { targets: [singerTwo] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().singSong(fiveSong, singerTwo)).toBeSuccessfulCommand();
  });

  it("the boosted singer enables the play CTA and the bot's solo sing", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 1,
      play: [naveensUkulele, { card: singer, isDrying: false }],
      hand: [weCouldBeImmortals],
    });
    const singerId = testEngine.findCardInstanceId(singer, "play");

    expect(testEngine.asPlayerOne().getPlayCardDisabledReason(weCouldBeImmortals)?.code).toBe(
      "SONG_NO_SINGER",
    );
    expect(songCandidates(testEngine, weCouldBeImmortals, "sing")).toEqual([]);

    expect(
      testEngine.asPlayerOne().activateAbility(naveensUkulele, { targets: [singer] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getPlayCardDisabledReason(weCouldBeImmortals)).toBeNull();
    expect(songCandidates(testEngine, weCouldBeImmortals, "sing")).toEqual([
      { cost: "sing", singer: singerId },
    ]);
  });

  it("the bot offers the Sing Together the boost makes reachable (1 + 3 + 2 = 6)", () => {
    const partner = createMockCharacter({
      id: "naveens-ukulele-partner",
      name: "Partner",
      cost: 2,
    });
    const duet = createMockSong({
      id: "naveens-ukulele-duet",
      name: "Duet",
      cost: 6,
      text: "Sing Together 6",
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 1,
      play: [naveensUkulele, { card: singer, isDrying: false }, { card: partner, isDrying: false }],
      hand: [duet],
    });
    const singers = [
      testEngine.findCardInstanceId(singer, "play"),
      testEngine.findCardInstanceId(partner, "play"),
    ].sort();

    expect(songCandidates(testEngine, duet, "singTogether")).toEqual([]);
    expect(
      testEngine.asPlayerOne().activateAbility(naveensUkulele, { targets: [singer] }),
    ).toBeSuccessfulCommand();

    const offered = songCandidates(testEngine, duet, "singTogether").map((cost) =>
      "singers" in cost ? [...cost.singers].sort() : [],
    );
    expect(offered).toContainEqual(singers);
  });
});
