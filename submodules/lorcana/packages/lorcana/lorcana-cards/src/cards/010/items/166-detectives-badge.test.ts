import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { mickeyMouseTrueFriend } from "../../001";
import { judyHoppsLeadDetective } from "../characters/150-judy-hopps-lead-detective";
import { detectivesBadge } from "./166-detectives-badge";

describe("Detective's Badge", () => {
  it("PROTECT AND SERVE - gives the chosen character Resist +1 and Detective until the start of your next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [detectivesBadge, mickeyMouseTrueFriend],
      inkwell: 1,
      deck: 2,
    });

    expect(
      testEngine.asPlayerOne().activateAbility(detectivesBadge, {
        ability: "PROTECT AND SERVE",
        targets: [mickeyMouseTrueFriend],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getKeywordValue(mickeyMouseTrueFriend, "Resist")).toBe(1);
    expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Detective")).toBe(
      true,
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getKeywordValue(mickeyMouseTrueFriend, "Resist")).toBe(1);
    expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Detective")).toBe(
      true,
    );

    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getKeywordValue(mickeyMouseTrueFriend, "Resist")).toBeNull();
    expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Detective")).toBe(
      false,
    );
  });

  it("PROTECT AND SERVE - the granted Detective classification counts for other static abilities", () => {
    // Judy Hopps - Lead Detective LATERAL THINKING: during your turn, your Detective characters gain Alert.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [detectivesBadge, judyHoppsLeadDetective, mickeyMouseTrueFriend],
      inkwell: 1,
      deck: 2,
    });

    expect(testEngine.asPlayerOne().hasKeyword(mickeyMouseTrueFriend, "Alert")).toBe(false);

    expect(
      testEngine.asPlayerOne().activateAbility(detectivesBadge, {
        ability: "PROTECT AND SERVE",
        targets: [mickeyMouseTrueFriend],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().hasKeyword(mickeyMouseTrueFriend, "Alert")).toBe(true);
  });
});
