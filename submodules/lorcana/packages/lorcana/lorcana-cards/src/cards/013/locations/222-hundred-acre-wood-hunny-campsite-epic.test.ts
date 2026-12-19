import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { hundredAcreWoodHunnyCampsiteEpic } from "./222-hundred-acre-wood-hunny-campsite-epic";

const hunnyCharacter = createMockCharacter({
  id: "hunny-campsite-epic-hunny-character",
  name: "Hunny Character",
  cost: 2,
  strength: 1,
  willpower: 2,
  lore: 1,
  classifications: ["Storyborn", "Hunny"],
});

const plainCharacter = createMockCharacter({
  id: "hunny-campsite-epic-plain-character",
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
          hundredAcreWoodHunnyCampsiteEpic,
          { card: plainCharacter, atLocation: hundredAcreWoodHunnyCampsiteEpic },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getDerivedWillpowerForCard(plainCharacter)).toBe(
        plainCharacter.willpower + 1,
      );
    });

    it("does not change the willpower of characters elsewhere", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hundredAcreWoodHunnyCampsiteEpic, plainCharacter],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getDerivedWillpowerForCard(plainCharacter)).toBe(
        plainCharacter.willpower,
      );
    });

    it("applies once a character moves here", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hundredAcreWoodHunnyCampsiteEpic, { card: plainCharacter, isDrying: false }],
        inkwell: hundredAcreWoodHunnyCampsiteEpic.moveCost,
        deck: 2,
      });

      expect(
        testEngine
          .asPlayerOne()
          .moveCharacterToLocation(plainCharacter, hundredAcreWoodHunnyCampsiteEpic),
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
          hundredAcreWoodHunnyCampsiteEpic,
          { card: hunnyCharacter, atLocation: hundredAcreWoodHunnyCampsiteEpic, isDrying: false },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(hunnyCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(hunnyCharacter.lore + 1);
    });

    it("a non-Hunny character here quests for its printed lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          hundredAcreWoodHunnyCampsiteEpic,
          { card: plainCharacter, atLocation: hundredAcreWoodHunnyCampsiteEpic, isDrying: false },
        ],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(plainCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(plainCharacter.lore);
    });

    it("a Hunny character elsewhere quests for its printed lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hundredAcreWoodHunnyCampsiteEpic, { card: hunnyCharacter, isDrying: false }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(hunnyCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(hunnyCharacter.lore);
    });
  });
});
