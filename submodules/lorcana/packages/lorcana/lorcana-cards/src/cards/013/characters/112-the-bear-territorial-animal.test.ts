import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { theBearTerritorialAnimal } from "./112-the-bear-territorial-animal";

describe("The Bear - Territorial Animal", () => {
  describe("SAVAGE FURY - While this character has damage, he gets +3 {S}.", () => {
    it("gets +3 {S} while damaged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: theBearTerritorialAnimal, damage: 1 }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardStrength(theBearTerritorialAnimal)).toBe(
        theBearTerritorialAnimal.strength + 3,
      );
    });

    it("has base {S} with no damage", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [theBearTerritorialAnimal],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardStrength(theBearTerritorialAnimal)).toBe(
        theBearTerritorialAnimal.strength,
      );
    });
  });
});
