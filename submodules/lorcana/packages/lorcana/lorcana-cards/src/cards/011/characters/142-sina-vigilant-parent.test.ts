import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  LorcanaTestEngine,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { sinaVigilantParent } from "./142-sina-vigilant-parent";

const alertEvasiveTarget = createMockCharacter({
  id: "sina-alert-evasive-target",
  name: "Alert Evasive Target",
  cost: 2,
  strength: 1,
  willpower: 9,
  abilities: [
    {
      id: "sina-alert-evasive-target-evasive",
      type: "keyword",
      keyword: "Evasive",
      text: "Evasive",
    },
  ],
});

describe("Sina - Vigilant Parent", () => {
  it("should have alert ability", () => {
    const testEngine = new LorcanaTestEngine({
      play: [sinaVigilantParent],
    });

    const cardUnderTest = testEngine.getCardModel(sinaVigilantParent);
    expect(cardUnderTest.hasAlert()).toBe(true);
  });

  describe("Alert - printed keyword is defined as a keyword ability", () => {
    it("defines the Alert keyword ability and is no longer flagged missingImplementation", () => {
      expect(sinaVigilantParent.abilities).toContainEqual(
        expect.objectContaining({ type: "keyword", keyword: "Alert" }),
      );
      expect(sinaVigilantParent.missingImplementation).toBeUndefined();
    });

    it("challenges an exerted Evasive character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: sinaVigilantParent, isDrying: false }],
          deck: 2,
        },
        {
          play: [{ card: alertEvasiveTarget, exerted: true, isDrying: false }],
          deck: 2,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(sinaVigilantParent, alertEvasiveTarget),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getDamage(alertEvasiveTarget)).toBe(
        sinaVigilantParent.strength,
      );
    });
  });
});

describe("sinaVigilantParent card data", () => {
  it("is no longer flagged missingTests now that its tests exist", () => {
    expect(sinaVigilantParent.missingTests).toBeUndefined();
  });
});
