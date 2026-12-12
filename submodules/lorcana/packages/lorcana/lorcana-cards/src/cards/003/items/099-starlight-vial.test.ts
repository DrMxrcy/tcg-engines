import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { bosssOrders, healWhatHasBeenHurt } from "../actions";
import { simbaScrappyCub } from "../characters";
import { starlightVial } from "./099-starlight-vial";

const singer = createMockCharacter({
  id: "starlight-vial-singer",
  name: "Starlight Vial Singer",
  cost: 3,
});

describe("Starlight Vial", () => {
  it("reduces the cost of the next action you play this turn by 2", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [healWhatHasBeenHurt],
      inkwell: 1,
      play: [starlightVial, simbaScrappyCub],
    });

    expect(testEngine.asPlayerOne().canPlayCard(healWhatHasBeenHurt)).toBe(false);

    const result = testEngine.asPlayerOne().activateAbility(starlightVial, {
      ability: "EFFICIENT ENERGY",
    });

    expect(result).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().canPlayCard(healWhatHasBeenHurt)).toBe(true);
    expect(
      testEngine.asPlayerOne().playCard(healWhatHasBeenHurt, {
        targets: [simbaScrappyCub],
      }),
    ).toBeSuccessfulCommand();
  });

  it("draws 2 cards, then chooses and discards a card for TRAP 2", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [bosssOrders, healWhatHasBeenHurt],
      inkwell: 2,
      play: [starlightVial],
    });

    const result = testEngine.asPlayerOne().activateAbility(starlightVial, {
      ability: "TRAP",
    });

    expect(result).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(starlightVial)).toBe("discard");
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 2, deck: 0 });

    expect(testEngine.asPlayerOne().respondWith(healWhatHasBeenHurt)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, discard: 2 });
    expect(testEngine.asPlayerOne().getCardZone(healWhatHasBeenHurt)).toBe("discard");
  });

  // CR 4.3.6: the reduction applies to the next action you play even if you pay an
  // alternate cost (singing is an alternate cost, CR 1.5.5.1), so singing uses it up.
  it("is used up by a song you sing, so the next action pays full cost", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [healWhatHasBeenHurt, bosssOrders],
      inkwell: 0,
      play: [starlightVial, { card: singer, isDrying: false }],
      deck: [simbaScrappyCub],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(starlightVial, { ability: "EFFICIENT ENERGY" }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().canPlayCard(bosssOrders)).toBe(true);

    const singerId = testEngine.findCardInstanceId(singer, "play", "p1");
    expect(
      testEngine.asPlayerOne().playCard(healWhatHasBeenHurt, {
        cost: { cost: "sing", singer: singerId },
        targets: [singerId],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(healWhatHasBeenHurt)).toBe("discard");

    expect(testEngine.asPlayerOne().canPlayCard(bosssOrders)).toBe(false);
  });
});
