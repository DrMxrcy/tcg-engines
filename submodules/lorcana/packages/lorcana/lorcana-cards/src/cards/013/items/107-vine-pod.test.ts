import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { vinePod } from "./107-vine-pod";

const podCharacter = createMockCharacter({
  id: "vine-pod-character-in-play",
  name: "Pod Hero",
  version: "Sprout",
  cost: 2,
});

const sameNameInHand = createMockCharacter({
  id: "vine-pod-same-name-in-hand",
  name: "Pod Hero",
  version: "Full Bloom",
  cost: 6,
  strength: 5,
  willpower: 5,
});

const otherNameInHand = createMockCharacter({
  id: "vine-pod-other-name-in-hand",
  name: "Someone Else",
  cost: 6,
});

const opposingCharacter = createMockCharacter({
  id: "vine-pod-opposing-character",
  name: "Opposing Character",
  cost: 2,
});

describe("Vine Pod", () => {
  describe("FRAGILE HUSK - This item enters play exerted.", () => {
    it("enters play exerted when played", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [vinePod],
        inkwell: vinePod.cost,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(vinePod)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(vinePod)).toBe("play");
      expect(testEngine.asPlayerOne().isExerted(vinePod)).toBe(true);
    });
  });

  describe("REGENERATE - {E}, 1 {I} - Banish chosen character of yours. You may play a character with the same name as that character for free.", () => {
    it("banishes your chosen character and plays a same-name character from hand for free", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [vinePod, podCharacter],
        hand: [sameNameInHand],
        inkwell: 1,
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(vinePod, {
          ability: "REGENERATE",
          targets: [podCharacter],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(podCharacter)).toBe("discard");

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vinePod, {
          resolveOptional: true,
          targets: [sameNameInHand],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(sameNameInHand)).toBe("play");
      expect(testEngine.asPlayerOne().isExerted(vinePod)).toBe(true);
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });

    it("does not play a character with a different name", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [vinePod, podCharacter],
        hand: [otherNameInHand],
        inkwell: 1,
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(vinePod, {
          ability: "REGENERATE",
          targets: [podCharacter],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(podCharacter)).toBe("discard");

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vinePod, {
          resolveOptional: true,
          targets: [otherNameInHand],
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(otherNameInHand)).toBe("hand");
    });

    it("rejects a different-name choice and still lets you play the same-name character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [vinePod, podCharacter],
        hand: [otherNameInHand, sameNameInHand],
        inkwell: 1,
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(vinePod, {
          ability: "REGENERATE",
          targets: [podCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vinePod, {
          resolveOptional: true,
          targets: [otherNameInHand],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(otherNameInHand)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(sameNameInHand)).toBe("hand");

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vinePod, {
          resolveOptional: true,
          targets: [sameNameInHand],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(sameNameInHand)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(otherNameInHand)).toBe("hand");
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });

    it("can decline to play the same-name character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [vinePod, podCharacter],
        hand: [sameNameInHand],
        inkwell: 1,
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(vinePod, {
          ability: "REGENERATE",
          targets: [podCharacter],
        }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(vinePod, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(podCharacter)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(sameNameInHand)).toBe("hand");
    });

    it("cannot banish an opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [vinePod, podCharacter],
          inkwell: 1,
          deck: 2,
        },
        { play: [opposingCharacter], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(vinePod, {
          ability: "REGENERATE",
          targets: [opposingCharacter],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingCharacter)).toBe("play");
    });

    it("cannot be activated without 1 ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [vinePod, podCharacter],
        inkwell: 0,
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().activateAbility(vinePod, {
          ability: "REGENERATE",
          targets: [podCharacter],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(podCharacter)).toBe("play");
    });
  });
});
