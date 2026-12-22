import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { rafikiMysticalFighter } from "./054-rafiki-mystical-fighter";

const hyenaCharacter = createMockCharacter({
  id: "rafiki-test-hyena",
  name: "Hyena Defender",
  cost: 2,
  strength: 3,
  willpower: 5,
  lore: 1,
  classifications: ["Hyena"],
});

const nonHyenaCharacter = createMockCharacter({
  id: "rafiki-test-non-hyena",
  name: "Non-Hyena Defender",
  cost: 2,
  strength: 1,
  willpower: 5,
  lore: 1,
});

describe("Rafiki - Mystical Fighter", () => {
  describe("Challenger +3", () => {
    it("has the Challenger keyword", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [rafikiMysticalFighter],
        deck: 1,
      });

      expect(testEngine.asPlayerOne().hasKeyword(rafikiMysticalFighter, "Challenger")).toBe(true);
    });
  });

  describe("ANCIENT SKILLS - Whenever he challenges a Hyena character, this character takes no damage from the challenge.", () => {
    it("takes no damage when challenging a Hyena character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: rafikiMysticalFighter, isDrying: false }],
          deck: 1,
        },
        {
          play: [{ card: hyenaCharacter, exerted: true }],
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(rafikiMysticalFighter, hyenaCharacter),
      ).toBeSuccessfulCommand();

      // Rafiki should take no damage from the Hyena
      expect(testEngine.asPlayerOne()).toHaveDamage({
        card: rafikiMysticalFighter,
        value: 0,
      });

      // Hyena should still take damage from Rafiki
      expect(testEngine.asPlayerTwo()).toHaveDamage({
        card: hyenaCharacter,
        value: rafikiMysticalFighter.strength + 3, // +3 from Challenger
      });
    });

    it("takes normal damage when challenging a non-Hyena character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: rafikiMysticalFighter, isDrying: false }],
          deck: 1,
        },
        {
          play: [{ card: nonHyenaCharacter, exerted: true }],
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(rafikiMysticalFighter, nonHyenaCharacter),
      ).toBeSuccessfulCommand();

      // Rafiki should take normal damage from the non-Hyena character's strength
      expect(testEngine.asPlayerOne()).toHaveDamage({
        card: rafikiMysticalFighter,
        value: nonHyenaCharacter.strength,
      });
    });
  });
});

describe("Rafiki - Mystical Fighter - ANCIENT SKILLS limits", () => {
  it("does not protect him when a Hyena challenges him", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: rafikiMysticalFighter, exerted: true }], deck: 3 },
      { play: [{ card: hyenaCharacter, isDrying: false }], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(hyenaCharacter, rafikiMysticalFighter),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(rafikiMysticalFighter)).toBe("discard");
  });

  it("does not prevent effect damage later in the turn", () => {
    const damageAction = createMockAction({
      id: "rafiki-test-damage",
      name: "Deal 1",
      cost: 0,
      abilities: [
        { type: "action", effect: { type: "deal-damage", amount: 1, target: "CHOSEN_CHARACTER" } },
      ],
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: rafikiMysticalFighter, isDrying: false }], hand: [damageAction], deck: 1 },
      { play: [{ card: hyenaCharacter, exerted: true }], deck: 1 },
    );

    expect(
      testEngine.asPlayerOne().challenge(rafikiMysticalFighter, hyenaCharacter),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().playCard(damageAction, { targets: [rafikiMysticalFighter] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveDamage({ card: rafikiMysticalFighter, value: 1 });
  });

  // The protection covers "the challenge" that triggered it, even if that Hyena
  // deals no damage (Shenzi - Hyena Pack Leader has 0 {S}).
  it("does not carry over from a 0 {S} Hyena to a later challenge this turn", () => {
    const harmlessHyena = createMockCharacter({
      id: "rafiki-test-harmless-hyena",
      name: "Harmless Hyena",
      cost: 2,
      strength: 0,
      willpower: 5,
      classifications: ["Hyena"],
    });
    const readyAction = createMockAction({
      id: "rafiki-test-ready",
      name: "Ready",
      cost: 0,
      abilities: [{ type: "action", effect: { type: "ready", target: "CHOSEN_CHARACTER" } }],
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: rafikiMysticalFighter, isDrying: false }], hand: [readyAction], deck: 1 },
      {
        play: [
          { card: harmlessHyena, exerted: true },
          { card: nonHyenaCharacter, exerted: true },
        ],
        deck: 1,
      },
    );

    expect(
      testEngine.asPlayerOne().challenge(rafikiMysticalFighter, harmlessHyena),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().playCard(readyAction, { targets: [rafikiMysticalFighter] }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().challenge(rafikiMysticalFighter, nonHyenaCharacter),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveDamage({
      card: rafikiMysticalFighter,
      value: nonHyenaCharacter.strength,
    });
  });
});
