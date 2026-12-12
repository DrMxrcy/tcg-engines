import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mauiSoaringDemigod } from "./113-maui-soaring-demigod";
import { heiheiAccidentalExplorer } from "./107-heihei-accidental-explorer";

const nonHeiHeiCharacter = createMockCharacter({
  id: "non-heihei-character",
  name: "Random Character",
  cost: 2,
  willpower: 5,
  lore: 1,
});

const exertedOpponent = createMockCharacter({
  id: "maui-exerted-opponent",
  name: "Exerted Opponent",
  cost: 1,
  strength: 1,
  willpower: 3,
});

describe("Maui - Soaring Demigod", () => {
  describe("Reckless", () => {
    it("has Reckless keyword", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: mauiSoaringDemigod, isDrying: false }],
      });

      expect(testEngine.hasKeyword(mauiSoaringDemigod, "Reckless")).toBe(true);
    });

    it("cannot quest due to Reckless", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: mauiSoaringDemigod, isDrying: false }],
      });

      expect(testEngine.asPlayerOne().quest(mauiSoaringDemigod)).not.toBeSuccessfulCommand();
    });

    it("must challenge if able: its controller cannot pass turn while it is ready and can challenge (CR 8.7.3)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: mauiSoaringDemigod, isDrying: false }], deck: 3 },
        { play: [{ card: exertedOpponent, exerted: true, isDrying: false }], deck: 3 },
      );

      expect(testEngine.asPlayerOne().canChallenge(mauiSoaringDemigod, exertedOpponent)).toBe(true);
      expect(testEngine.asPlayerOne().passTurn().success).toBe(false);
    });
  });

  describe("IN MA BELLY — Whenever a character of yours named HeiHei quests, this character gets +1 {L} and loses Reckless this turn.", () => {
    it("gets +1 lore when HeiHei quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          { card: mauiSoaringDemigod, isDrying: false },
          { card: heiheiAccidentalExplorer, isDrying: false },
        ],
      });

      expect(testEngine.asPlayerOne().quest(heiheiAccidentalExplorer)).toBeSuccessfulCommand();

      expect(testEngine.getCard(mauiSoaringDemigod).lore).toBe(mauiSoaringDemigod.lore + 1);
    });

    it("can quest this turn after HeiHei quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          { card: mauiSoaringDemigod, isDrying: false },
          { card: heiheiAccidentalExplorer, isDrying: false },
        ],
      });

      expect(testEngine.hasKeyword(mauiSoaringDemigod, "Reckless")).toBe(true);

      expect(testEngine.asPlayerOne().quest(heiheiAccidentalExplorer)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().quest(mauiSoaringDemigod)).toBeSuccessfulCommand();
    });

    it("after HeiHei quests, Maui no longer has Reckless and does not block passing the turn (CR 8.7.3)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: mauiSoaringDemigod, isDrying: false },
            { card: heiheiAccidentalExplorer, isDrying: false },
          ],
          deck: 3,
        },
        { play: [{ card: exertedOpponent, exerted: true, isDrying: false }], deck: 3 },
      );

      expect(testEngine.asPlayerOne().quest(heiheiAccidentalExplorer)).toBeSuccessfulCommand();

      expect(testEngine.hasKeyword(mauiSoaringDemigod, "Reckless")).toBe(false);
      expect(testEngine.isExerted(mauiSoaringDemigod)).toBe(false);
      expect(testEngine.asPlayerOne().canChallenge(mauiSoaringDemigod, exertedOpponent)).toBe(true);
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    });
  });
});
