import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { hanasInkcaster } from "./171-hanas-inkcaster";

const damagedCharacter = createMockCharacter({
  id: "hanas-inkcaster-damaged",
  name: "Damaged Character",
  cost: 3,
  willpower: 6,
});

const stackedCharacter = createMockCharacter({
  id: "hanas-inkcaster-stacked",
  name: "Stacked Character",
  cost: 4,
  willpower: 6,
});

const cardUnder = createMockCharacter({
  id: "hanas-inkcaster-card-under",
  name: "Stacked Character",
  cost: 2,
});

describe("Hana's Inkcaster", () => {
  describe("REJUVENATING FLOURISH - {E} - Remove up to 2 damage from chosen character. If there's a card under that character, they gain Resist +1 until the start of your next turn.", () => {
    it("removes 2 damage from the chosen character without granting Resist", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().isExerted(hanasInkcaster)).toBe(true);
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(1);
      expect(testEngine.asPlayerOne().hasKeyword(damagedCharacter, "Resist")).toBe(false);
    });

    it("gives Resist +1 until the start of your next turn when there's a card under the character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [hanasInkcaster, { card: stackedCharacter, damage: 2, cardsUnder: [cardUnder] }],
          deck: 2,
        },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [stackedCharacter],
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getDamage(stackedCharacter)).toBe(0);
      expect(testEngine.asPlayerOne().getKeywordValue(stackedCharacter, "Resist")).toBe(1);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getKeywordValue(stackedCharacter, "Resist")).toBe(1);

      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(stackedCharacter, "Resist")).toBe(false);
    });

    it("lets the player choose to remove fewer than 2 damage (up to 2)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
        }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [damagedCharacter], amount: 1 }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(2);
    });

    it("lets the player choose to remove 0 damage", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
        }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [damagedCharacter], amount: 0 }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });

    it("still gives Resist +1 when fewer than 2 damage is removed from a character with a card under it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: stackedCharacter, damage: 2, cardsUnder: [cardUnder] }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
        }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [stackedCharacter], amount: 1 }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(stackedCharacter)).toBe(1);
      expect(testEngine.asPlayerOne().getKeywordValue(stackedCharacter, "Resist")).toBe(1);
    });

    it("removes fewer than 2 damage when the amount is passed with the targets at activation", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
          amount: 1,
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(2);
    });

    it("removes 0 damage when amount 0 is passed with the targets at activation", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
          amount: 0,
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });

    it("never removes more than 2 damage even when a larger amount is passed", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
          amount: 5,
        }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(1);
    });

    it("rejects a negative amount", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
          amount: -1,
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(hanasInkcaster)).toBe(false);
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });

    it("rejects a fractional amount", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
          amount: 1.5,
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(hanasInkcaster)).toBe(false);
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });

    it("rejects a raw activateAbility move with a non-number amount", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hanasInkcaster, { card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      const result = testEngine.getServerEngine().engine.executeMove("activateAbility", {
        args: {
          cardId: testEngine.findCardInstanceId(hanasInkcaster, "play"),
          abilityIndex: 0,
          targets: [testEngine.findCardInstanceId(damagedCharacter, "play")],
          amount: "1" as unknown as number,
        },
      });

      expect(result.success).toBe(false);
      expect(testEngine.asPlayerOne().isExerted(hanasInkcaster)).toBe(false);
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });

    it("cannot be activated while exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          { card: hanasInkcaster, exerted: true },
          { card: damagedCharacter, damage: 3 },
        ],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hanasInkcaster, {
          ability: "REJUVENATING FLOURISH",
          targets: [damagedCharacter],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });
  });
});
