import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  LorcanaTestEngine,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { violetParrAtWitsEnd } from "./178-violet-parr-at-wits-end";

const alertEvasiveTarget = createMockCharacter({
  id: "violet-parr-alert-evasive-target",
  name: "Alert Evasive Target",
  cost: 2,
  strength: 1,
  willpower: 9,
  abilities: [
    {
      id: "violet-parr-alert-evasive-target-evasive",
      type: "keyword",
      keyword: "Evasive",
      text: "Evasive",
    },
  ],
});

const evasiveDefender = createMockCharacter({
  id: "violet-parr-evasive-defender",
  name: "Evasive Defender",
  cost: 2,
  strength: 2,
  willpower: 3,
  abilities: [
    {
      id: "violet-parr-evasive-defender-evasive",
      type: "keyword",
      keyword: "Evasive",
      text: "Evasive",
    },
  ],
});

describe("Violet Parr - At Wits' End", () => {
  describe("Alert (This character can challenge as if they had Evasive.)", () => {
    it("should have the Alert keyword ability", () => {
      const testEngine = new LorcanaTestEngine({
        play: [violetParrAtWitsEnd],
      });

      const cardUnderTest = testEngine.getCardModel(violetParrAtWitsEnd);
      expect(cardUnderTest.hasAlert()).toBe(true);
    });

    it("can challenge an opposing Evasive character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: violetParrAtWitsEnd, isDrying: false }],
        },
        {
          play: [{ card: evasiveDefender, exerted: true }],
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(violetParrAtWitsEnd, evasiveDefender),
      ).toBeSuccessfulCommand();
    });
  });

  describe("Alert - printed keyword is defined as a keyword ability", () => {
    it("defines the Alert keyword ability and is no longer flagged missingImplementation", () => {
      expect(violetParrAtWitsEnd.abilities).toContainEqual(
        expect.objectContaining({ type: "keyword", keyword: "Alert" }),
      );
      expect(violetParrAtWitsEnd.missingImplementation).toBeUndefined();
    });

    it("challenges an exerted Evasive character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: violetParrAtWitsEnd, isDrying: false }],
          deck: 2,
        },
        {
          play: [{ card: alertEvasiveTarget, exerted: true, isDrying: false }],
          deck: 2,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(violetParrAtWitsEnd, alertEvasiveTarget),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getDamage(alertEvasiveTarget)).toBe(
        violetParrAtWitsEnd.strength,
      );
    });
  });
});

describe("violetParrAtWitsEnd card data", () => {
  it("is no longer flagged missingTests now that its tests exist", () => {
    expect(violetParrAtWitsEnd.missingTests).toBeUndefined();
  });
});
