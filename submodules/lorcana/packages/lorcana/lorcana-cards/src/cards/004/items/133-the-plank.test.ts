import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { thePlank } from "./133-the-plank";

const doomedHero = createMockCharacter({
  id: "the-plank-hero",
  name: "Doomed Hero",
  cost: 3,
  classifications: ["Storyborn", "Hero"],
});

const schemingVillain = createMockCharacter({
  id: "the-plank-villain",
  name: "Scheming Villain",
  cost: 3,
  classifications: ["Storyborn", "Villain"],
});

describe("The Plank", () => {
  it("banishes the chosen Hero character with the first mode", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        inkwell: 2,
        play: [thePlank],
      },
      {
        play: [doomedHero],
      },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(thePlank, {
        choiceIndex: 0,
        targets: [doomedHero],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().getCardZone(doomedHero)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(thePlank)).toBe("discard");
  });

  it("refuses the Hero mode while only a Villain can be chosen", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 2,
      play: [{ card: thePlank }, { card: schemingVillain, exerted: true, isDrying: false }],
    });

    expect(testEngine.asPlayerOne().activateAbility(thePlank, { choiceIndex: 0 }).success).toBe(
      false,
    );
    expect(testEngine.asPlayerOne().getCardZone(thePlank)).toBe("play");
  });

  it("takes only a target of the chosen mode", () => {
    const board = () =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        inkwell: 2,
        play: [thePlank, doomedHero, { card: schemingVillain, exerted: true }],
      });
    for (const [choiceIndex, targets] of [
      [0, [schemingVillain]],
      [1, [doomedHero]],
      [0, [schemingVillain, doomedHero]],
      // The mode comes first: a target alone does not say which one.
      [undefined, [schemingVillain]],
    ] as const) {
      const testEngine = board();
      expect(
        testEngine.asPlayerOne().activateAbility(thePlank, { choiceIndex, targets: [...targets] })
          .success,
      ).toBe(false);
      expect(testEngine.asPlayerOne().getCardZone(thePlank)).toBe("play");
    }

    const testEngine = board();
    const heroId = testEngine.findCardInstanceId(doomedHero, "play", "player_one");
    const villainId = testEngine.findCardInstanceId(schemingVillain, "play", "player_one");
    const planned = testEngine
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.flatMap((candidate) =>
        candidate.family === "activateAbility" ? [[candidate.choiceIndex, candidate.targets]] : [],
      );
    expect(planned).toEqual([
      [0, [heroId]],
      [1, [villainId]],
    ]);
  });

  it("can be used with no legal mode and does nothing", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 2,
      play: [thePlank],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(thePlank, { choiceIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(thePlank)).toBe("discard");
  });

  it("readies the chosen Villain and stops them from questing for the rest of the turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 2,
      play: [{ card: thePlank }, { card: schemingVillain, exerted: true, isDrying: false }],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(thePlank, {
        choiceIndex: 1,
        targets: [schemingVillain],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(schemingVillain)).toBe(false);
    expect(testEngine.asPlayerOne().quest(schemingVillain).success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(thePlank)).toBe("discard");
  });
});
