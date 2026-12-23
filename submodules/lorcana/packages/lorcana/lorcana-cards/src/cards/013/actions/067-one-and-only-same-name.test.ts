import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { oneAndOnly } from "./067-one-and-only";
import { woodyHelpingAFriend } from "../characters/001-woody-helping-a-friend";
import { woodyBuzzLightyearBestBuddies } from "../characters/028-woody-buzz-lightyear-best-buddies";

// The catalog spells the same character "HeiHei" (sets 1-5) and "Heihei" (sets 6-14);
// 002/043 and 011/058 are even the same card (canonicalId ci_aw8).
const heiheiOld = createMockCharacter({ id: "same-name-heihei-old", name: "HeiHei", cost: 2 });
const heiheiNew = createMockCharacter({ id: "same-name-heihei-new", name: "Heihei", cost: 2 });

describe("One and Only - same name", () => {
  it("banishes a same-name character whose catalog spelling differs only in case", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneAndOnly], inkwell: oneAndOnly.cost, play: [heiheiOld] },
      { play: [heiheiNew] },
    );
    expect(
      testEngine.asPlayerOne().playCard(oneAndOnly, { targets: [heiheiOld] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(heiheiOld)).toBe("play");
    expect(testEngine.asPlayerTwo().getCardZone(heiheiNew)).toBe("discard");
  });

  it("banishes a two-name card that shares the chosen character's name (CR 5.2.6.1)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneAndOnly], inkwell: oneAndOnly.cost, play: [woodyHelpingAFriend] },
      { play: [woodyBuzzLightyearBestBuddies] },
    );
    expect(
      testEngine.asPlayerOne().playCard(oneAndOnly, { targets: [woodyHelpingAFriend] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(woodyHelpingAFriend)).toBe("play");
    expect(testEngine.asPlayerTwo().getCardZone(woodyBuzzLightyearBestBuddies)).toBe("discard");
  });

  it("banishes a single-name card when the chosen character has two names", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneAndOnly], inkwell: oneAndOnly.cost, play: [woodyBuzzLightyearBestBuddies] },
      { play: [woodyHelpingAFriend, heiheiNew] },
    );
    expect(
      testEngine.asPlayerOne().playCard(oneAndOnly, { targets: [woodyBuzzLightyearBestBuddies] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(woodyHelpingAFriend)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(heiheiNew)).toBe("play");
  });
});
