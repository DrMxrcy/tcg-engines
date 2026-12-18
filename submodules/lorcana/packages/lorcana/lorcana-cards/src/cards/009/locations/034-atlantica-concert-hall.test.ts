import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { ursulaVanessa } from "../characters/022-ursula-vanessa";
import { atlanticaConcertHall } from "./034-atlantica-concert-hall";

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

const choirGuest = createMockCharacter({
  id: "set9-atlantica-choir-guest",
  name: "Choir Guest",
  cost: 2,
});

const deepBallad = createMockSong({
  id: "set9-atlantica-deep-ballad",
  name: "Deep Ballad",
  cost: 4,
  text: "Sing Together 4",
});

describe("Atlantica - Concert Hall", () => {
  it("increases the singer threshold for characters here by 2", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [deepBallad],
      play: [atlanticaConcertHall, choirGuest],
      inkwell: atlanticaConcertHall.moveCost,
    });

    expect(testEngine.asPlayerOne().singSong(deepBallad, choirGuest).success).toBe(false);
    expect(
      testEngine.asPlayerOne().moveCharacterToLocation(choirGuest, atlanticaConcertHall).success,
    ).toBe(true);
    expect(testEngine.asPlayerOne().singSong(deepBallad, choirGuest)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(deepBallad)).toBe("discard");
  });
});

describe("Atlantica - Concert Hall: sing-cost boost in play options and the bot planner", () => {
  const sixSong = createMockSong({
    id: "set9-atlantica-six-song",
    name: "Six Song",
    cost: 6,
    text: "A test song.",
  });
  const sevenSong = createMockSong({
    id: "set9-atlantica-seven-song",
    name: "Seven Song",
    cost: 7,
    text: "A test song.",
  });

  it("CR 8.11.3: Singer adds to the +2 (Ursula - Vanessa, cost 2, Singer 4, here counts as 6)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [sixSong, sevenSong],
      play: [
        atlanticaConcertHall,
        { card: ursulaVanessa, isDrying: false, atLocation: atlanticaConcertHall },
      ],
    });

    expect(testEngine.asPlayerOne().singSong(sevenSong, ursulaVanessa).success).toBe(false);
    expect(testEngine.asPlayerOne().isExerted(ursulaVanessa)).toBe(false);
    expect(testEngine.asPlayerOne().singSong(sixSong, ursulaVanessa)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(sixSong)).toBe("discard");
  });

  it("the boosted singer here makes the song playable without ink: play CTA enabled, playCard picks the sing cost", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [deepBallad],
      play: [
        atlanticaConcertHall,
        { card: choirGuest, isDrying: false, atLocation: atlanticaConcertHall },
      ],
    });

    expect(testEngine.asPlayerOne().getPlayCardDisabledReason(deepBallad)).toBeNull();
    expect(testEngine.asPlayerOne().playCard(deepBallad)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().isExerted(choirGuest)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(deepBallad)).toBe("discard");
  });

  it("the bot planner offers the solo sing and the Sing Together for the boosted singer only", () => {
    const awayGuest = createMockCharacter({
      id: "set9-atlantica-away-guest",
      name: "Away Guest",
      cost: 2,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [deepBallad],
      play: [
        atlanticaConcertHall,
        { card: choirGuest, isDrying: false, atLocation: atlanticaConcertHall },
        { card: awayGuest, isDrying: false },
      ],
    });
    const hereId = testEngine.findCardInstanceId(choirGuest, "play");
    const awayId = testEngine.findCardInstanceId(awayGuest, "play");

    expect(songCandidates(testEngine, deepBallad, "sing")).toEqual([
      { cost: "sing", singer: hereId },
    ]);
    const singTogether = songCandidates(testEngine, deepBallad, "singTogether");
    expect(singTogether).toContainEqual({ cost: "singTogether", singers: [hereId] });
    expect(singTogether).not.toContainEqual({ cost: "singTogether", singers: [awayId] });
  });
});
