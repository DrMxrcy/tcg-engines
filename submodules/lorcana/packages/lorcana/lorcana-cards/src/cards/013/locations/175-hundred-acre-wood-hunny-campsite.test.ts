import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { hundredAcreWoodHunnyCampsite } from "./175-hundred-acre-wood-hunny-campsite";

const hunnyCharacter = createMockCharacter({
  id: "hunny-campsite-hunny-character",
  name: "Hunny Character",
  cost: 2,
  strength: 1,
  willpower: 2,
  lore: 1,
  classifications: ["Storyborn", "Hunny"],
});

const plainCharacter = createMockCharacter({
  id: "hunny-campsite-plain-character",
  name: "Plain Character",
  cost: 2,
  strength: 1,
  willpower: 2,
  lore: 1,
  classifications: ["Storyborn"],
});

describe("Hundred Acre Wood - Hunny Campsite", () => {
  describe("HOME AWAY FROM HOME - Characters get +1 {W} while here.", () => {
    it("gives characters here +1 willpower", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          hundredAcreWoodHunnyCampsite,
          { card: plainCharacter, atLocation: hundredAcreWoodHunnyCampsite },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getDerivedWillpowerForCard(plainCharacter)).toBe(
        plainCharacter.willpower + 1,
      );
    });

    it("does not change the willpower of characters elsewhere", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hundredAcreWoodHunnyCampsite, plainCharacter],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getDerivedWillpowerForCard(plainCharacter)).toBe(
        plainCharacter.willpower,
      );
    });

    it("applies once a character moves here", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hundredAcreWoodHunnyCampsite, { card: plainCharacter, isDrying: false }],
        inkwell: hundredAcreWoodHunnyCampsite.moveCost,
        deck: 2,
      });

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(plainCharacter, hundredAcreWoodHunnyCampsite),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDerivedWillpowerForCard(plainCharacter)).toBe(
        plainCharacter.willpower + 1,
      );
    });
  });

  describe("HUNNY QUEST - Hunny characters get +1 {L} while here.", () => {
    it("a Hunny character here quests for 1 more lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          hundredAcreWoodHunnyCampsite,
          { card: hunnyCharacter, atLocation: hundredAcreWoodHunnyCampsite, isDrying: false },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(hunnyCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(hunnyCharacter.lore + 1);
    });

    it("a non-Hunny character here quests for its printed lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          hundredAcreWoodHunnyCampsite,
          { card: plainCharacter, atLocation: hundredAcreWoodHunnyCampsite, isDrying: false },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(plainCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(plainCharacter.lore);
    });

    it("a Hunny character elsewhere quests for its printed lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hundredAcreWoodHunnyCampsite, { card: hunnyCharacter, isDrying: false }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(hunnyCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(hunnyCharacter.lore);
    });
  });
});
