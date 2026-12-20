import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { arielOnHumanLegs, simbaProtectiveCub } from "../../001";
import { onYourFeetNow } from "./130-on-your-feet-now";
import { cogsworthGrandfatherClock } from "../../002/characters/142-cogsworth-grandfather-clock";

describe("On Your Feet! Now!", () => {
  it("readies your characters, deals 1 damage to each, and keeps them from questing this turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [onYourFeetNow],
      inkwell: onYourFeetNow.cost,
      play: [
        { card: arielOnHumanLegs, exerted: true },
        { card: simbaProtectiveCub, exerted: true },
      ],
    });

    expect(testEngine.asPlayerOne().playCard(onYourFeetNow)).toBeSuccessfulCommand();

    expect(testEngine.asServer().getCard(arielOnHumanLegs).exerted).toBe(false);
    expect(testEngine.asServer().getCard(simbaProtectiveCub).exerted).toBe(false);
    expect(testEngine.asServer().getDamage(arielOnHumanLegs)).toBe(1);
    expect(testEngine.asServer().getDamage(simbaProtectiveCub)).toBe(1);
    expect(testEngine.hasRestriction(arielOnHumanLegs, "cant-quest")).toBe(true);
    expect(testEngine.hasRestriction(simbaProtectiveCub, "cant-quest")).toBe(true);
  });

  it("ruling: a character with Resist +1 takes no damage but still can't quest for the rest of the turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [onYourFeetNow],
      inkwell: onYourFeetNow.cost,
      play: [cogsworthGrandfatherClock, { card: arielOnHumanLegs, exerted: true, isDrying: false }],
      deck: 2,
    });

    expect(testEngine.asPlayerOne().playCard(onYourFeetNow)).toBeSuccessfulCommand();

    expect(testEngine.asServer().getCard(arielOnHumanLegs).exerted).toBe(false);
    expect(testEngine.asServer().getDamage(arielOnHumanLegs)).toBe(0);
    expect(testEngine.asPlayerOne().quest(arielOnHumanLegs)).not.toBeSuccessfulCommand();
  });
});
