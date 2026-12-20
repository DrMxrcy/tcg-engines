import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { rush } from "../../../helpers/abilities/rush";
import { heroWork } from "./132-hero-work";

// Handoff 3 item 5. CR 6.4.2.2: applied static abilities generated from a resolved
// effect affect only cards in play when it resolved. A Hero played after Hero Work
// gets neither the +1 {S} nor the granted challenge trigger.
const lateHero = createMockCharacter({
  id: "hero-work-late-hero",
  name: "Late Hero",
  cost: 1,
  strength: 2,
  willpower: 5,
  lore: 1,
  classifications: ["Storyborn", "Hero"],
  abilities: [rush],
});
const earlyHero = createMockCharacter({
  id: "hero-work-early-hero",
  name: "Early Hero",
  cost: 3,
  strength: 2,
  willpower: 5,
  lore: 1,
  classifications: ["Storyborn", "Hero"],
});
const defender = createMockCharacter({
  id: "hero-work-late-defender",
  name: "Defender",
  cost: 2,
  strength: 1,
  willpower: 6,
  lore: 1,
});

describe("Hero Work - characters played after it resolves", () => {
  it("a Hero played after Hero Work gets no +1 {S} and no granted lore-swing", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [heroWork, lateHero],
        inkwell: heroWork.cost + lateHero.cost,
        play: [{ card: earlyHero, isDrying: false }],
        deck: 3,
      },
      { play: [{ card: defender, exerted: true }], deck: 3 },
      { startingLore: { player_one: 0, player_two: 3 } },
    );

    expect(testEngine.asPlayerOne().playCard(heroWork)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardStrength(earlyHero)).toBe(earlyHero.strength + 1);

    expect(testEngine.asPlayerOne().playCard(lateHero)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardStrength(lateHero)).toBe(lateHero.strength);
    expect(
      testEngine.asPlayerOne().hasTemporaryAbility(lateHero, "hero-work-challenge-lore-swing"),
    ).toBe(false);

    // Rush lets the late Hero challenge now; no lore swing may fire.
    expect(testEngine.asPlayerOne().challenge(lateHero, defender)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getDamage(defender)).toBe(lateHero.strength);
    expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    expect(testEngine.getLore(PLAYER_TWO)).toBe(3);
  });
});
