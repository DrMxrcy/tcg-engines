import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { mickeyMouseTrueFriend, simbaProtectiveCub } from "../../001";
import { arthurWizardsApprentice } from "../../002/characters/035-arthur-wizards-apprentice";
import { littleJohnImpermanentOutlaw } from "../../010/characters/092-little-john-impermanent-outlaw";
import { rooLittleHelper } from "../../011/characters/137-roo-little-helper";
import { candyDrift } from "./039-candy-drift";

describe("Candy Drift", () => {
  it("draws a card, buffs your chosen character, and banishes them at end of turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [candyDrift],
      inkwell: candyDrift.cost,
      play: [simbaProtectiveCub],
      deck: [mickeyMouseTrueFriend, mickeyMouseTrueFriend],
    });
    const playerOne = testEngine.asPlayerOne();

    expect(
      playerOne.playCard(candyDrift, { targets: [simbaProtectiveCub] }),
    ).toBeSuccessfulCommand();
    expect(playerOne.getZonesCardCount().hand).toBe(1);
    expect(playerOne.getCardStrength(simbaProtectiveCub)).toBe(simbaProtectiveCub.strength + 5);
    expect(testEngine.asServer().getState().G.triggeredAbilities.registrations).toHaveLength(1);

    expect(playerOne.passTurn()).toBeSuccessfulCommand();
    expect(playerOne.getBagCount()).toBe(0);
    expect(testEngine.asServer().getState().G.triggeredAbilities.registrations).toHaveLength(0);
    expect(playerOne.getCardZone(simbaProtectiveCub)).toBe("discard");
  });

  it("draws a card without a target for the rest of the effect", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [candyDrift],
      inkwell: candyDrift.cost,
      play: [],
      deck: [mickeyMouseTrueFriend, mickeyMouseTrueFriend],
    });
    const playerOne = testEngine.asPlayerOne();

    expect(playerOne.playCard(candyDrift)).toBeSuccessfulCommand();
    expect(playerOne.getZonesCardCount().hand).toBe(1);
    expect(testEngine.asServer().getState().G.triggeredAbilities.registrations).toHaveLength(0);
  });

  it("does not banish a character that was returned to hand and played again (CR 7.1.6)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [candyDrift],
      inkwell: candyDrift.cost + simbaProtectiveCub.cost,
      play: [simbaProtectiveCub, { card: arthurWizardsApprentice, isDrying: false }],
      deck: [mickeyMouseTrueFriend, mickeyMouseTrueFriend],
    });
    const playerOne = testEngine.asPlayerOne();

    expect(
      playerOne.playCard(candyDrift, { targets: [simbaProtectiveCub] }),
    ).toBeSuccessfulCommand();
    expect(playerOne.quest(arthurWizardsApprentice)).toBeSuccessfulCommand();
    expect(
      playerOne.resolvePendingByCard(arthurWizardsApprentice, {
        resolveOptional: true,
        targets: [simbaProtectiveCub],
      }),
    ).toBeSuccessfulCommand();
    expect(playerOne.getCardZone(simbaProtectiveCub)).toBe("hand");
    expect(testEngine.asServer().getState().G.triggeredAbilities.registrations).toHaveLength(0);

    expect(playerOne.playCard(simbaProtectiveCub)).toBeSuccessfulCommand();
    expect(playerOne.passTurn()).toBeSuccessfulCommand();
    expect(playerOne.getCardZone(simbaProtectiveCub)).toBe("play");
  });

  it("does not pull a character back out from under a card it was put under (CR 7.1.6)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [candyDrift],
      inkwell: candyDrift.cost,
      play: [{ card: rooLittleHelper, isDrying: false }, littleJohnImpermanentOutlaw],
      deck: [mickeyMouseTrueFriend, mickeyMouseTrueFriend],
    });
    const playerOne = testEngine.asPlayerOne();

    expect(playerOne.playCard(candyDrift, { targets: [rooLittleHelper] })).toBeSuccessfulCommand();
    expect(
      playerOne.activateAbility(rooLittleHelper, { ability: "HOPPING IN" }),
    ).toBeSuccessfulCommand();
    expect(
      playerOne.resolveNextPending({ targets: [littleJohnImpermanentOutlaw] }),
    ).toBeSuccessfulCommand();
    expect(playerOne.getCardZone(rooLittleHelper)).toBe("limbo");
    expect(testEngine.asServer().getState().G.triggeredAbilities.registrations).toHaveLength(0);
    expect(
      playerOne.resolvePendingByCard(littleJohnImpermanentOutlaw, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(playerOne.passTurn()).toBeSuccessfulCommand();
    expect(playerOne.getCardZone(rooLittleHelper)).toBe("limbo");
    expect(testEngine.getCardsUnder(littleJohnImpermanentOutlaw)).toHaveLength(1);
  });
});
