import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { arielOnHumanLegs } from "../../001";
import { mauiSoaringDemigod } from "../characters";
import { divebomb } from "./128-divebomb";
import { feliciaAlwaysHungry } from "../../002/characters/107-felicia-always-hungry";
import { support } from "../../../helpers/abilities/support";

describe("Divebomb", () => {
  it("banishes one of your reckless characters to banish a weaker chosen character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [divebomb],
        inkwell: divebomb.cost,
        play: [mauiSoaringDemigod],
      },
      {
        play: [arielOnHumanLegs],
      },
    );

    expect(
      testEngine.asPlayerOne().playCard(divebomb, {
        targets: [mauiSoaringDemigod],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);

    const [pendingEffect] = testEngine.asPlayerOne().getPendingEffects();
    const arielId = testEngine.findCardInstanceId(arielOnHumanLegs, "play", "player_two");
    expect(pendingEffect?.selectionContext).toMatchObject({ kind: "target-selection" });
    expect(pendingEffect?.selectionContext?.kind).toBe("target-selection");
    if (pendingEffect?.selectionContext?.kind !== "target-selection") {
      throw new Error("Expected a target-selection prompt");
    }
    expect(pendingEffect.selectionContext.cardCandidateIds).toEqual([arielId]);

    expect(
      testEngine.asPlayerOne().resolveNextPending({
        targets: [arielOnHumanLegs],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(mauiSoaringDemigod)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(arielOnHumanLegs)).toBe("discard");
  });

  it("ruling: compares with the banished Reckless character's Strength including Support (6 lets you banish a 5 {S} character)", () => {
    const supporter = createMockCharacter({
      id: "divebomb-ruling-supporter",
      name: "Divebomb Supporter",
      cost: 3,
      strength: 3,
      abilities: [support],
    });
    const fiveStrength = createMockCharacter({
      id: "divebomb-ruling-five-strength",
      name: "Five Strength",
      cost: 4,
      strength: 5,
      willpower: 5,
    });
    const sixStrength = createMockCharacter({
      id: "divebomb-ruling-six-strength",
      name: "Six Strength",
      cost: 5,
      strength: 6,
      willpower: 6,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [divebomb],
        inkwell: divebomb.cost,
        play: [
          { card: supporter, isDrying: false },
          { card: feliciaAlwaysHungry, isDrying: false },
        ],
        deck: 2,
      },
      {
        play: [fiveStrength, sixStrength],
      },
    );

    expect(testEngine.asPlayerOne().quest(supporter)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveOnlyBag({
        resolveOptional: true,
        targets: [feliciaAlwaysHungry],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardStrength(feliciaAlwaysHungry)).toBe(6);

    expect(
      testEngine.asPlayerOne().playCard(divebomb, {
        targets: [feliciaAlwaysHungry],
      }),
    ).toBeSuccessfulCommand();

    const fiveId = testEngine.findCardInstanceId(fiveStrength, "play", "player_two");
    const sixId = testEngine.findCardInstanceId(sixStrength, "play", "player_two");
    const [pendingEffect] = testEngine.asPlayerOne().getPendingEffects();
    if (pendingEffect?.selectionContext?.kind !== "target-selection") {
      throw new Error("Expected a target-selection prompt");
    }
    expect(pendingEffect.selectionContext.cardCandidateIds).toContain(fiveId);
    expect(pendingEffect.selectionContext.cardCandidateIds).not.toContain(sixId);

    expect(
      testEngine.asPlayerOne().resolveNextPending({
        targets: [fiveStrength],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(feliciaAlwaysHungry)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(fiveStrength)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(sixStrength)).toBe("play");
  });
});
