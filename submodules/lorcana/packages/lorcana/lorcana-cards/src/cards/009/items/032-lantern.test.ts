import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { heiheiBoatSnack } from "../../001";
import { stitchRockStar } from "../characters/003-stitch-rock-star";
import { lantern } from "./032-lantern";

describe("Lantern", () => {
  it("reduces the cost of the next character you play this turn by 1", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [heiheiBoatSnack],
      inkwell: heiheiBoatSnack.cost - 1,
      play: [lantern],
    });

    expect(testEngine.asPlayerOne().canPlayCard(heiheiBoatSnack)).toBe(false);

    expect(
      testEngine.asPlayerOne().activateAbility(lantern, {
        ability: "BIRTHDAY LIGHTS",
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().canPlayCard(heiheiBoatSnack)).toBe(true);
    expect(testEngine.asPlayerOne().playCard(heiheiBoatSnack)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().isExerted(lantern)).toBe(true);
  });
});

describe("Lantern — official rulings (CHORE-121)", () => {
  it("ruling: Lantern reduces the ink paid, not the cost, so a cost 3 character does not qualify for Stitch - Rock Star's Adoring Fans", () => {
    const costThreeCharacter = createMockCharacter({
      id: "lantern-cost-three-character",
      name: "Cost Three Character",
      cost: 3,
      strength: 2,
      willpower: 2,
      lore: 1,
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: 3,
        inkwell: costThreeCharacter.cost - 1,
        hand: [costThreeCharacter],
        play: [lantern, stitchRockStar],
      },
      { deck: 2 },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(lantern, { ability: "BIRTHDAY LIGHTS" }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(costThreeCharacter)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().isExerted(costThreeCharacter)).toBe(false);
    expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(3);
  });
});
