import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { arielOnHumanLegs, mickeyMouseTrueFriend, simbaProtectiveCub } from "../../001";
import { lastditchEffort } from "./062-last-ditch-effort";
import { cogsworthGrandfatherClock } from "../../002/characters/142-cogsworth-grandfather-clock";

describe("Last-Ditch Effort", () => {
  it("exerts a chosen opposing character and gives your chosen character Challenger +2 this turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [lastditchEffort],
        inkwell: lastditchEffort.cost,
        play: [arielOnHumanLegs, mickeyMouseTrueFriend],
      },
      {
        play: [simbaProtectiveCub],
      },
    );

    expect(
      testEngine.asPlayerOne().playCard(lastditchEffort, {
        targets: [simbaProtectiveCub, arielOnHumanLegs],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().isExerted(simbaProtectiveCub)).toBe(true);
    expect(testEngine.getKeywordValue(arielOnHumanLegs, "Challenger")).toBe(2);
  });

  it("ruling: with only a Ward character opposing, nothing is exerted but your character still gains Challenger +2", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [lastditchEffort],
        inkwell: lastditchEffort.cost,
        play: [arielOnHumanLegs],
      },
      {
        play: [cogsworthGrandfatherClock],
      },
    );

    expect(
      testEngine.asPlayerOne().playCard(lastditchEffort, {
        targets: [arielOnHumanLegs],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().isExerted(cogsworthGrandfatherClock)).toBe(false);
    expect(testEngine.getKeywordValue(arielOnHumanLegs, "Challenger")).toBe(2);
  });
});
