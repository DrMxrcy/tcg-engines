// Place in: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/013/actions/
// Run:      bun test --cwd packages/lorcana/lorcana-cards src/cards/013/actions/same-name-case-and-dual-name.test.ts
// Modelled on 067-one-and-only.test.ts (same imports/helpers).
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { oneAndOnly } from "./067-one-and-only";
import { woodyHelpingAFriend } from "../characters/001-woody-helping-a-friend";
import { woodyBuzzLightyearBestBuddies } from "../characters/028-woody-buzz-lightyear-best-buddies";

// The catalog spells the same character "HeiHei" (sets 1-5) and "Heihei" (sets 6-14);
// 002/043 and 011/058 are even the same card (canonicalId ci_aw8).
const heiheiOld = createMockCharacter({ id: "same-name-heihei-old", name: "HeiHei", cost: 2 });
const heiheiNew = createMockCharacter({ id: "same-name-heihei-new", name: "Heihei", cost: 2 });

describe("One and Only - 'same name' must use the engine's own name rules (cardHasName)", () => {
  it("banishes a same-name character whose catalog spelling differs only in case", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneAndOnly], inkwell: oneAndOnly.cost, play: [heiheiOld] },
      { play: [heiheiNew] },
    );
    expect(
      testEngine.asPlayerOne().playCard(oneAndOnly, { targets: [heiheiOld] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(heiheiOld)).toBe("play");
    // BUG: stays in "play" (target-resolver.ts compares definition.name with !==).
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
    // BUG: "Woody & Buzz Lightyear" stays in "play" although cardHasName(card, "Woody") is true.
    expect(testEngine.asPlayerTwo().getCardZone(woodyBuzzLightyearBestBuddies)).toBe("discard");
  });
});
