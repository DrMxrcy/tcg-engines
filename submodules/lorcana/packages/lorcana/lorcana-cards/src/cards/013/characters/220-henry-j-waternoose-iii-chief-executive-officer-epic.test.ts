import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { henryJWaternooseIiiChiefExecutiveOfficerEpic } from "./220-henry-j-waternoose-iii-chief-executive-officer-epic";
import { hotPotato } from "../../006/actions/195-hot-potato";

describe("Henry J. Waternoose III - Chief Executive Officer", () => {
  describe("THE BOTTOM LINE - While you have more cards in your inkwell than each opposing player, this character gets +2 {L} and gains Ward.", () => {
    it("quests for 2 more lore while you have more cards in your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: henryJWaternooseIiiChiefExecutiveOfficerEpic, isDrying: false }],
          inkwell: 3,
          deck: 2,
        },
        { inkwell: 2, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().getCardLore(henryJWaternooseIiiChiefExecutiveOfficerEpic),
      ).toBe(henryJWaternooseIiiChiefExecutiveOfficerEpic.lore + 2);
      expect(
        testEngine.asPlayerOne().quest(henryJWaternooseIiiChiefExecutiveOfficerEpic),
      ).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(
        henryJWaternooseIiiChiefExecutiveOfficerEpic.lore + 2,
      );
    });

    it("quests for its printed lore when the inkwells are equal", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: henryJWaternooseIiiChiefExecutiveOfficerEpic, isDrying: false }],
          inkwell: 3,
          deck: 2,
        },
        { inkwell: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().quest(henryJWaternooseIiiChiefExecutiveOfficerEpic),
      ).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(
        henryJWaternooseIiiChiefExecutiveOfficerEpic.lore,
      );
    });

    it("has Ward: opponents cannot choose it while you have more cards in your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [henryJWaternooseIiiChiefExecutiveOfficerEpic], inkwell: 4, deck: 2 },
        { hand: [hotPotato], inkwell: hotPotato.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerTwo()
          .playCardWithChoice(hotPotato, 0, {
            targets: [henryJWaternooseIiiChiefExecutiveOfficerEpic],
          }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(henryJWaternooseIiiChiefExecutiveOfficerEpic)).toBe(
        0,
      );
    });

    it("can be chosen by opponents when you do not have more cards in your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [henryJWaternooseIiiChiefExecutiveOfficerEpic], inkwell: 2, deck: 2 },
        { hand: [hotPotato], inkwell: hotPotato.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerTwo()
          .playCardWithChoice(hotPotato, 0, {
            targets: [henryJWaternooseIiiChiefExecutiveOfficerEpic],
          }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(henryJWaternooseIiiChiefExecutiveOfficerEpic)).toBe(
        2,
      );
    });
  });
});
