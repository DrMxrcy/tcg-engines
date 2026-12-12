import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { bodyguard } from "../../../helpers/abilities/bodyguard";
import { mickeyMouseMusketeerCaptain } from "./016-mickey-mouse-musketeer-captain";

const mickeyBase = createMockCharacter({
  id: "musketeer-captain-shift-base",
  name: "Mickey Mouse",
  cost: 2,
});

const bodyguardAlly = createMockCharacter({
  id: "musketeer-captain-bodyguard-ally",
  name: "Bodyguard Ally",
  cost: 1,
  abilities: [bodyguard],
});

const setupShift = () => {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [mickeyMouseMusketeerCaptain],
      play: [{ card: mickeyBase, isDrying: false }, bodyguardAlly],
      inkwell: 5,
      deck: 6,
    },
    { deck: 3 },
  );
  const shiftTarget = testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
  expect(
    testEngine.asPlayerOne().playCard(mickeyMouseMusketeerCaptain, {
      cost: { cost: "shift", shiftTarget },
    }),
  ).toBeSuccessfulCommand();
  return testEngine;
};

describe("Mickey Mouse - Musketeer Captain", () => {
  it("has Shift, Bodyguard, and Support keywords", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [mickeyMouseMusketeerCaptain],
    });

    expect(testEngine.asPlayerOne().hasKeyword(mickeyMouseMusketeerCaptain, "Shift")).toBe(true);
    expect(testEngine.asPlayerOne().hasKeyword(mickeyMouseMusketeerCaptain, "Bodyguard")).toBe(
      true,
    );
    expect(testEngine.asPlayerOne().hasKeyword(mickeyMouseMusketeerCaptain, "Support")).toBe(true);
  });

  describe("MUSKETEERS UNITED - When you play this character, if you used Shift to play him, you may draw a card for each character with Bodyguard you have in play.", () => {
    it("does NOT trigger when played normally (without Shift)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [mickeyMouseMusketeerCaptain],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    });

    it("asks the player after a Shift play instead of drawing automatically", () => {
      const testEngine = setupShift();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
    });

    it("accepting draws a card for each character with Bodyguard (Mickey + ally = 2)", () => {
      const testEngine = setupShift();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(mickeyMouseMusketeerCaptain, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(2);
    });

    it("declining draws nothing", () => {
      const testEngine = setupShift();
      const deckBefore = testEngine.asPlayerOne().getZonesCardCount().deck;

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(mickeyMouseMusketeerCaptain, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
      expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(deckBefore);
    });
  });
});
