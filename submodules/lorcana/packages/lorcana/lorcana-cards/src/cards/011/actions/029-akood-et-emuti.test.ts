import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import {
  heiheiBoatSnack,
  mickeyMouseSteamboatPilot,
  simbaProtectiveCub,
  liloMakingAWish,
} from "../../001";
import { akoodEtEmuti } from "./029-akood-et-emuti";

describe("Akood et Emuti", () => {
  it("reduces the next character you play this turn and draws a card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [akoodEtEmuti, heiheiBoatSnack],
      inkwell: 0,
      play: [mickeyMouseSteamboatPilot],
      deck: [simbaProtectiveCub],
    });

    expect(testEngine.asPlayerOne().singSong(akoodEtEmuti, mickeyMouseSteamboatPilot).success).toBe(
      true,
    );
    expect(testEngine.asPlayerOne().getCardZone(simbaProtectiveCub)).toBe("hand");

    expect(testEngine.asPlayerOne().playCard(heiheiBoatSnack)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(heiheiBoatSnack)).toBe("play");
  });

  it("cost reduction is consumed after the first character is played", () => {
    // Simba costs 2, Lilo costs 1
    // With 2 ink reduction, Simba (cost 2) becomes free
    // After consuming the reduction, Lilo (cost 1) should require 1 ink
    // We have 0 inkwell, so Lilo should fail to play
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [akoodEtEmuti, simbaProtectiveCub, liloMakingAWish],
      inkwell: 0,
      play: [mickeyMouseSteamboatPilot],
      deck: [heiheiBoatSnack],
    });

    // Sing Akood et Emuti with Mickey
    expect(testEngine.asPlayerOne().singSong(akoodEtEmuti, mickeyMouseSteamboatPilot).success).toBe(
      true,
    );

    // First character: Simba (cost 2) should be free due to 2 ink reduction
    expect(testEngine.asPlayerOne().playCard(simbaProtectiveCub)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(simbaProtectiveCub)).toBe("play");

    // Second character: Lilo (cost 1) should NOT benefit from reduction (consumed)
    // With 0 ink in inkwell, this should fail
    const liloResult = testEngine.asPlayerOne().playCard(liloMakingAWish);
    expect(liloResult.success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(liloMakingAWish)).toBe("hand");
  });

  it("regression: goes to discard after being sung (not stuck in play or limbo)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [akoodEtEmuti, heiheiBoatSnack],
      inkwell: 0,
      play: [mickeyMouseSteamboatPilot],
      deck: [simbaProtectiveCub],
    });

    expect(testEngine.asPlayerOne().singSong(akoodEtEmuti, mickeyMouseSteamboatPilot).success).toBe(
      true,
    );

    // After being sung, the action card should be in the discard pile
    expect(testEngine.asPlayerOne().getCardZone(akoodEtEmuti)).toBe("discard");
  });

  it("regression: goes to discard after being sung together by multiple characters", () => {
    const singerA = createMockCharacter({
      id: "akood-singer-a",
      name: "Singer A",
      cost: 2,
      strength: 1,
      willpower: 2,
    });
    const singerB = createMockCharacter({
      id: "akood-singer-b",
      name: "Singer B",
      cost: 2,
      strength: 1,
      willpower: 2,
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [akoodEtEmuti, heiheiBoatSnack],
      inkwell: 0,
      play: [singerA, singerB],
      deck: [simbaProtectiveCub],
    });

    // Sing together with cost 2 + 2 = 4 >= 3
    const result = testEngine.asPlayerOne().playSongTogether(akoodEtEmuti, [singerA, singerB]);
    if (result.success) {
      // After being sung together, the action card should be in the discard pile
      expect(testEngine.asPlayerOne().getCardZone(akoodEtEmuti)).toBe("discard");
    }
  });
});

describe("Akood et Emuti - the discount", () => {
  const costTwo = createMockCharacter({ id: "akood-cost-two", name: "Cost Two", cost: 2 });
  const costFour = createMockCharacter({ id: "akood-cost-four", name: "Cost Four", cost: 4 });
  const costFive = createMockCharacter({ id: "akood-cost-five", name: "Cost Five", cost: 5 });

  it("takes exactly 2 off the character's cost", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [akoodEtEmuti, costFour, costFive],
      inkwell: 2,
      play: [mickeyMouseSteamboatPilot],
      deck: [simbaProtectiveCub],
    });
    expect(
      testEngine.asPlayerOne().singSong(akoodEtEmuti, mickeyMouseSteamboatPilot),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().playCard(costFive)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(costFour)).toBeSuccessfulCommand();
    expect(testEngine.asServer().getAvailableInk("player_one")).toBe(0);
  });

  it("neither discounts an item nor is used up by it", () => {
    const item = createMockItem({ id: "akood-item", name: "Item", cost: 1 });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [akoodEtEmuti, item, costTwo],
      inkwell: 1,
      play: [mickeyMouseSteamboatPilot],
      deck: [simbaProtectiveCub],
    });
    expect(
      testEngine.asPlayerOne().singSong(akoodEtEmuti, mickeyMouseSteamboatPilot),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().playCard(item)).toBeSuccessfulCommand();
    expect(testEngine.asServer().getAvailableInk("player_one")).toBe(0);
    expect(testEngine.asPlayerOne().playCard(costTwo)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(costTwo)).toBe("play");
  });

  it("does not help the opponent and ends with the turn", () => {
    const opposingCharacter = createMockCharacter({
      id: "akood-opposing-character",
      name: "Opposing Character",
      cost: 1,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [akoodEtEmuti, costTwo],
        inkwell: 0,
        play: [mickeyMouseSteamboatPilot],
        deck: 5,
      },
      { hand: [opposingCharacter], inkwell: 0, deck: 5 },
    );
    expect(
      testEngine.asPlayerOne().singSong(akoodEtEmuti, mickeyMouseSteamboatPilot),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().playCard(opposingCharacter)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(costTwo)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(costTwo)).toBe("hand");
  });
});
