import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { heiheiBoatSnack } from "../../001/characters/007-heihei-boat-snack";
import { jetsamUrsulasSpy } from "../../001/characters/046-jetsam-ursulas-spy";
import { aliceGrowingGirl } from "../characters/137-alice-growing-girl";
import { dragonGem } from "./033-dragon-gem";

describe("Dragon Gem", () => {
  it("returns a character card with Support from your discard to your hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      discard: [heiheiBoatSnack],
      inkwell: 3,
      play: [dragonGem],
    });

    const result = testEngine.asPlayerOne().activateAbility(dragonGem, {
      targets: [heiheiBoatSnack],
    });

    expect(result).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(heiheiBoatSnack)).toBe("hand");
  });

  it("does not let you choose a character card without Support", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      discard: [jetsamUrsulasSpy],
      inkwell: 3,
      play: [dragonGem],
    });

    const result = testEngine.asPlayerOne().activateAbility(dragonGem, {
      targets: [jetsamUrsulasSpy],
    });

    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(jetsamUrsulasSpy)).toBe("discard");
  });

  describe("Fabled Release Notes - Alice / Dragon Gem", () => {
    it("cannot return Alice - Growing Girl, with or without another Alice in play", () => {
      // Alice does not have Support, and GOOD ADVICE gives it only to characters in play.
      for (const play of [[dragonGem], [dragonGem, aliceGrowingGirl]]) {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
          discard: [aliceGrowingGirl],
          inkwell: 3,
          play,
        });
        const aliceId = testEngine.getCardInstanceIdsInZone("discard", PLAYER_ONE)[0]!;

        expect(
          testEngine.asPlayerOne().activateAbility(dragonGem, { targets: [aliceId] }).success,
        ).toBe(false);
        expect(testEngine.asPlayerOne().getCardZone(aliceId)).toBe("discard");
      }
    });
  });
});
