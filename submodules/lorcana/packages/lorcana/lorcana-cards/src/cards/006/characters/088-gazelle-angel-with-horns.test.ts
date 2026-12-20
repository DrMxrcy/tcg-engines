import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { gazelleAngelWithHorns } from "./088-gazelle-angel-with-horns";

const targetCharacter = createMockCharacter({
  id: "gazelle-awh-target",
  name: "Target Character",
  cost: 3,
  strength: 2,
  willpower: 3,
  lore: 1,
});

describe("Gazelle - Angel with Horns", () => {
  describe("YOU CAN REALLY MOVE", () => {
    it("grants Evasive to chosen character when played", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [targetCharacter],
        hand: [gazelleAngelWithHorns],
        inkwell: gazelleAngelWithHorns.cost,
      });

      expect(testEngine.asPlayerOne().playCard(gazelleAngelWithHorns)).toBeSuccessfulCommand();

      // Resolve the bag effect
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(gazelleAngelWithHorns),
      ).toBeSuccessfulCommand();

      // Choose the target character
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [targetCharacter] }),
      ).toBeSuccessfulCommand();

      // Target character should now have Evasive
      expect(testEngine.asPlayerOne().hasKeyword(targetCharacter, "Evasive")).toBe(true);
    });

    it("Evasive lasts through the opponent's turn and expires at the start of your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [targetCharacter],
          hand: [gazelleAngelWithHorns],
          inkwell: gazelleAngelWithHorns.cost,
          deck: 5,
        },
        { deck: 5 },
      );

      testEngine.asPlayerOne().playCard(gazelleAngelWithHorns);
      testEngine.asPlayerOne().resolvePendingByCard(gazelleAngelWithHorns);
      testEngine.asPlayerOne().resolveNextPending({ targets: [targetCharacter] });

      expect(testEngine.asPlayerOne().hasKeyword(targetCharacter, "Evasive")).toBe(true);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // Opponent's turn: Evasive still holds.
      expect(testEngine.asPlayerTwo().hasKeyword(targetCharacter, "Evasive")).toBe(true);

      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().hasKeyword(targetCharacter, "Evasive")).toBe(false);
    });
  });
});

// Printed: "chosen character gains Evasive until the start of your next turn."
describe("Gazelle - Angel with Horns: Evasive lasts through the opponent's turn", () => {
  it("the chosen character keeps Evasive in the opponent's turn and loses it at the start of yours", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [targetCharacter],
        hand: [gazelleAngelWithHorns],
        inkwell: gazelleAngelWithHorns.cost,
        deck: 5,
      },
      { deck: 5 },
    );

    expect(game.asPlayerOne().playCard(gazelleAngelWithHorns)).toBeSuccessfulCommand();
    game.asPlayerOne().resolvePendingByCard(gazelleAngelWithHorns);
    game.asPlayerOne().resolveNextPending({ targets: [targetCharacter] });
    expect(game.hasKeyword(targetCharacter, "Evasive")).toBe(true);

    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.hasKeyword(targetCharacter, "Evasive")).toBe(true);

    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.hasKeyword(targetCharacter, "Evasive")).toBe(false);
  });
});

describe("card text (plan 135)", () => {
  it("matches the official English wording", () => {
    const printed = JSON.stringify({
      text: gazelleAngelWithHorns.text,
      abilities: gazelleAngelWithHorns.abilities,
      en: gazelleAngelWithHorns.i18n?.en,
    });
    expect(printed).toContain("YOU CAN REALLY MOVE");
    expect(printed).not.toContain("HOT DANCER");
    expect(printed).not.toContain("\"YOU ARE\"");
  });
});
