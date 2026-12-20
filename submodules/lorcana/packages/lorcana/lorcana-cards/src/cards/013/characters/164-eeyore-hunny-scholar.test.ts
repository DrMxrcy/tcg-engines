import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { eeyoreHunnyScholar } from "./164-eeyore-hunny-scholar";
import { hotPotato } from "../../006/actions/195-hot-potato";

const hunnyAlly = createMockCharacter({
  id: "eeyore-scholar-hunny-ally",
  name: "Hunny Ally",
  cost: 2,
  lore: 1,
  willpower: 5,
  classifications: ["Storyborn", "Hunny"],
});

const plainAlly = createMockCharacter({
  id: "eeyore-scholar-plain-ally",
  name: "Plain Ally",
  cost: 2,
  lore: 1,
  classifications: ["Storyborn"],
});

describe("Eeyore - Hunny Scholar", () => {
  describe("HUNNY TACTICS - Whenever this character quests, chosen Hunny character of yours gets +1 {L} and gains Ward until the start of your next turn.", () => {
    it("gives the chosen Hunny character +1 lore and Ward until the start of your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: eeyoreHunnyScholar, isDrying: false }, hunnyAlly], deck: 3 },
        { hand: [hotPotato], inkwell: hotPotato.cost, deck: 3 },
      );

      expect(testEngine.asPlayerOne().quest(eeyoreHunnyScholar)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(eeyoreHunnyScholar, { targets: [hunnyAlly] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardLore(hunnyAlly)).toBe(hunnyAlly.lore + 1);

      // Ward through the opponent's turn: they can't choose it.
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardLore(hunnyAlly)).toBe(hunnyAlly.lore + 1);
      expect(
        testEngine.asPlayerTwo().playCardWithChoice(hotPotato, 0, { targets: [hunnyAlly] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(hunnyAlly)).toBe(0);

      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardLore(hunnyAlly)).toBe(hunnyAlly.lore);
      expect(testEngine.asPlayerOne().hasKeyword(hunnyAlly, "Ward")).toBe(false);
    });

    it("can choose Eeyore himself", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: eeyoreHunnyScholar, isDrying: false }],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().quest(eeyoreHunnyScholar)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(eeyoreHunnyScholar, { targets: [eeyoreHunnyScholar] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardLore(eeyoreHunnyScholar)).toBe(
        eeyoreHunnyScholar.lore + 1,
      );
    });

    it("cannot choose a non-Hunny character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: eeyoreHunnyScholar, isDrying: false }, plainAlly],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().quest(eeyoreHunnyScholar)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(eeyoreHunnyScholar, { targets: [plainAlly] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardLore(plainAlly)).toBe(plainAlly.lore);
    });
  });
});

describe("card text (plan 135)", () => {
  it("matches the official English wording", () => {
    const printed = JSON.stringify({
      text: eeyoreHunnyScholar.text,
      abilities: eeyoreHunnyScholar.abilities,
      en: eeyoreHunnyScholar.i18n?.en,
    });
    expect(printed).toContain("HUNNY TACTICS");
    expect(printed).not.toContain("HUNNYTACTICS");
  });
});
