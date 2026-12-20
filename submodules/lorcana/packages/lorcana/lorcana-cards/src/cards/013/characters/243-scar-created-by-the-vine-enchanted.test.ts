import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { scarCreatedByTheVineEnchanted } from "./243-scar-created-by-the-vine-enchanted";

const floodbornAlly = createMockCharacter({
  id: "scar-vine-enchanted-floodborn-ally",
  name: "Floodborn Ally",
  cost: 3,
  strength: 4,
  willpower: 4,
  classifications: ["Floodborn"],
});

const storybornAlly = createMockCharacter({
  id: "scar-vine-enchanted-storyborn-ally",
  name: "Storyborn Ally",
  cost: 3,
  strength: 4,
  willpower: 4,
  classifications: ["Storyborn"],
});

const fragileFloodborn = createMockCharacter({
  id: "scar-vine-enchanted-fragile-floodborn",
  name: "Fragile Floodborn",
  cost: 1,
  strength: 1,
  willpower: 1,
  classifications: ["Floodborn"],
});

const fragileStoryborn = createMockCharacter({
  id: "scar-vine-enchanted-fragile-storyborn",
  name: "Fragile Storyborn",
  cost: 1,
  strength: 1,
  willpower: 1,
  classifications: ["Storyborn"],
});

const weakAttacker = createMockCharacter({
  id: "scar-vine-enchanted-weak-attacker",
  name: "Weak Attacker",
  cost: 1,
  strength: 1,
  willpower: 1,
});

const weakDefender = createMockCharacter({
  id: "scar-vine-enchanted-weak-defender",
  name: "Weak Defender",
  cost: 2,
  strength: 1,
  willpower: 2,
});

const toughDefender = createMockCharacter({
  id: "scar-vine-enchanted-tough-defender",
  name: "Tough Defender",
  cost: 4,
  strength: 3,
  willpower: 8,
});

const opposingAttacker = createMockCharacter({
  id: "scar-vine-enchanted-opposing-attacker",
  name: "Opposing Attacker",
  cost: 3,
  strength: 3,
  willpower: 5,
});

describe("Scar - Created by the Vine", () => {
  describe("VICTOR'S REWARD - During your turn, whenever one of your Floodborn characters banishes another character in a challenge, gain 1 lore.", () => {
    it("gains 1 lore when this Floodborn character banishes a character in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: scarCreatedByTheVineEnchanted, isDrying: false }], deck: 2 },
        { play: [{ card: weakDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(scarCreatedByTheVineEnchanted, weakDefender),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getCardZone(weakDefender)).toBe("discard");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("gains 1 lore when another Floodborn character of yours banishes a character in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [scarCreatedByTheVineEnchanted, { card: floodbornAlly, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: weakDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(floodbornAlly, weakDefender),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getCardZone(weakDefender)).toBe("discard");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("does not gain lore when a non-Floodborn character banishes a character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [scarCreatedByTheVineEnchanted, { card: storybornAlly, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: weakDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(storybornAlly, weakDefender),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getCardZone(weakDefender)).toBe("discard");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when the challenged character survives", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: scarCreatedByTheVineEnchanted, isDrying: false }], deck: 2 },
        { play: [{ card: toughDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(scarCreatedByTheVineEnchanted, toughDefender),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getCardZone(toughDefender)).toBe("play");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when your Floodborn character banishes a challenger during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            scarCreatedByTheVineEnchanted,
            { card: floodbornAlly, exerted: true, isDrying: false },
          ],
          deck: 2,
        },
        { play: [{ card: weakAttacker, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(weakAttacker, floodbornAlly),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(weakAttacker)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(floodbornAlly)).toBe("play");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });
  });

  describe("FILL THE RANKS - During an opponent's turn, whenever one of your Floodborn characters is banished, draw a card.", () => {
    it("draws a card when your Floodborn character is banished during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            scarCreatedByTheVineEnchanted,
            { card: fragileFloodborn, exerted: true, isDrying: false },
          ],
          hand: [],
          deck: 5,
        },
        { play: [{ card: opposingAttacker, isDrying: false }], deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(opposingAttacker, fragileFloodborn),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardZone(fragileFloodborn)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 4 });
    });

    it("does not draw when your Floodborn character is banished during your own turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [scarCreatedByTheVineEnchanted, { card: fragileFloodborn, isDrying: false }],
          hand: [],
          deck: 5,
        },
        { play: [{ card: opposingAttacker, exerted: true }], deck: 5 },
      );

      expect(
        testEngine.asPlayerOne().challenge(fragileFloodborn, opposingAttacker),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardZone(fragileFloodborn)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    });

    it("does not draw when a non-Floodborn character of yours is banished during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            scarCreatedByTheVineEnchanted,
            { card: fragileStoryborn, exerted: true, isDrying: false },
          ],
          hand: [],
          deck: 5,
        },
        { play: [{ card: opposingAttacker, isDrying: false }], deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(opposingAttacker, fragileStoryborn),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(fragileStoryborn)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    });
  });
});
