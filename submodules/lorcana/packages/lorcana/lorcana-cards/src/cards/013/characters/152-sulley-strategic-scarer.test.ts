import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { sulleyStrategicScarer } from "./152-sulley-strategic-scarer";

const filler = createMockCharacter({
  id: "sulley-strategic-scarer-filler",
  name: "Filler",
  cost: 3,
});

describe("Sulley - Strategic Scarer", () => {
  describe("JUMP SCARE - While you have 5 or more cards in your inkwell, this character gets +2 {S}.", () => {
    it("gets +2 {S} with 5 cards in your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sulleyStrategicScarer],
        inkwell: 5,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardStrength(sulleyStrategicScarer)).toBe(
        sulleyStrategicScarer.strength + 2,
      );
    });

    it("has base {S} with 4 cards in your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sulleyStrategicScarer],
        inkwell: 4,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardStrength(sulleyStrategicScarer)).toBe(
        sulleyStrategicScarer.strength,
      );
    });

    it("gets the bonus when the 5th card is put into your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sulleyStrategicScarer],
        hand: [filler],
        inkwell: 4,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().ink(filler)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardStrength(sulleyStrategicScarer)).toBe(
        sulleyStrategicScarer.strength + 2,
      );
    });

    it("keeps the bonus after the ink is spent (exerted ink cards still count)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sulleyStrategicScarer],
        hand: [filler],
        inkwell: 5,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(filler)).toBeSuccessfulCommand();
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(2);
      expect(testEngine.asPlayerOne().getCardStrength(sulleyStrategicScarer)).toBe(
        sulleyStrategicScarer.strength + 2,
      );
    });

    it("does not count the opponent's inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [sulleyStrategicScarer], inkwell: 2, deck: 2 },
        { inkwell: 7, deck: 2 },
      );

      expect(testEngine.asPlayerOne().getCardStrength(sulleyStrategicScarer)).toBe(
        sulleyStrategicScarer.strength,
      );
    });
  });
});
