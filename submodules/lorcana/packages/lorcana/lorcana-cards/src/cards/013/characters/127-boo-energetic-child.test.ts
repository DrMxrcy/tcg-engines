import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { booEnergeticChild } from "./127-boo-energetic-child";

const weakDefender = createMockCharacter({
  id: "boo-energetic-child-weak-defender",
  name: "Weak Defender",
  cost: 2,
  strength: 3,
  willpower: 5,
});

describe("Boo - Energetic Child", () => {
  it("can challenge the turn she is played and banishes a character with 3 strength or less without taking challenge damage", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [booEnergeticChild],
        inkwell: booEnergeticChild.cost,
      },
      {
        play: [{ card: weakDefender, exerted: true }],
      },
    );

    expect(testEngine.asPlayerOne().playCard(booEnergeticChild)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().challenge(booEnergeticChild, weakDefender),
    ).toBeSuccessfulCommand();
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(booEnergeticChild),
      ).toBeSuccessfulCommand();
    }

    expect(testEngine.asPlayerTwo().getCardZone(weakDefender)).toBe("discard");
    expect(testEngine.asPlayerOne()).toHaveDamage({ card: booEnergeticChild, value: 0 });
  });

  it("takes damage from a later challenge this turn", () => {
    const strongDefender = createMockCharacter({
      id: "boo-energetic-child-strong-defender",
      name: "Strong Defender",
      cost: 4,
      strength: 4,
      willpower: 9,
    });
    const readyAction = createMockAction({
      id: "boo-energetic-child-ready",
      name: "Ready",
      cost: 0,
      abilities: [{ type: "action", effect: { type: "ready", target: "CHOSEN_CHARACTER" } }],
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: booEnergeticChild, isDrying: false }], hand: [readyAction], deck: 3 },
      {
        play: [
          { card: weakDefender, exerted: true },
          { card: strongDefender, exerted: true },
        ],
        deck: 3,
      },
    );

    expect(
      testEngine.asPlayerOne().challenge(booEnergeticChild, weakDefender),
    ).toBeSuccessfulCommand();
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(booEnergeticChild),
      ).toBeSuccessfulCommand();
    }
    expect(testEngine.asPlayerTwo().getCardZone(weakDefender)).toBe("discard");

    expect(
      testEngine.asPlayerOne().playCard(readyAction, { targets: [booEnergeticChild] }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().challenge(booEnergeticChild, strongDefender),
    ).toBeSuccessfulCommand();

    // 4 damage: the first challenge's protection ended with that challenge.
    expect(testEngine.asPlayerOne().getCardZone(booEnergeticChild)).toBe("discard");
  });
});
