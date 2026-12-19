import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { goliathGuardianOfCastleWyvern } from "./119-goliath-guardian-of-castle-wyvern";

const gargoyleAlly = createMockCharacter({
  id: "goliath-guardian-gargoyle-ally",
  name: "Gargoyle Ally",
  cost: 2,
  strength: 2,
  willpower: 4,
  classifications: ["Storyborn", "Gargoyle"],
});

const plainAlly = createMockCharacter({
  id: "goliath-guardian-plain-ally",
  name: "Plain Ally",
  cost: 2,
  strength: 2,
  willpower: 4,
  classifications: ["Storyborn"],
});

const defender = createMockCharacter({
  id: "goliath-guardian-defender",
  name: "Defender",
  cost: 3,
  strength: 1,
  willpower: 8,
});

const opposingGargoyle = createMockCharacter({
  id: "goliath-guardian-opposing-gargoyle",
  name: "Opposing Gargoyle",
  cost: 2,
  strength: 1,
  willpower: 8,
  classifications: ["Storyborn", "Gargoyle"],
});

const filler1 = createMockCharacter({ id: "goliath-guardian-filler-1", name: "Filler 1", cost: 1 });
const filler2 = createMockCharacter({ id: "goliath-guardian-filler-2", name: "Filler 2", cost: 1 });
const filler3 = createMockCharacter({ id: "goliath-guardian-filler-3", name: "Filler 3", cost: 1 });

describe("Goliath - Guardian of Castle Wyvern", () => {
  describe("BE CAREFUL, ALL OF YOU - Whenever one of your Gargoyle characters challenges another character, gain 1 lore.", () => {
    it("gains 1 lore when Goliath challenges", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: goliathGuardianOfCastleWyvern, isDrying: false }], deck: 2 },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(goliathGuardianOfCastleWyvern, defender),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("gains 1 lore when another Gargoyle of yours challenges", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [goliathGuardianOfCastleWyvern, { card: gargoyleAlly, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().challenge(gargoyleAlly, defender)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("does not gain lore when a non-Gargoyle character challenges", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [goliathGuardianOfCastleWyvern, { card: plainAlly, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().challenge(plainAlly, defender)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when an opposing Gargoyle challenges", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: goliathGuardianOfCastleWyvern, exerted: true }], deck: 2 },
        { play: [{ card: opposingGargoyle, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(opposingGargoyle, goliathGuardianOfCastleWyvern),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      testEngine.asPlayerTwo().resolveAllBagEffects();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });
  });

  describe("STONE BY DAY - If you have 3 or more cards in your hand, this character can't ready.", () => {
    it("stays exerted through your ready step while you have 3 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: goliathGuardianOfCastleWyvern, exerted: true, isDrying: false }],
          hand: [filler1, filler2, filler3],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(goliathGuardianOfCastleWyvern)).toBe(true);
    });

    it("readies normally with 2 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: goliathGuardianOfCastleWyvern, exerted: true, isDrying: false }],
          hand: [filler1, filler2],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(goliathGuardianOfCastleWyvern)).toBe(false);
    });
  });
});
