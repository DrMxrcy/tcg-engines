import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { discardedArmor } from "./204-discarded-armor";

const armorTarget = createMockCharacter({
  id: "discarded-armor-target",
  name: "Armor Target",
  cost: 2,
});

const discardFodder = createMockCharacter({
  id: "discarded-armor-fodder",
  name: "Discard Fodder",
  cost: 1,
});

const discardSetupItem = createMockItem({
  id: "discarded-armor-setup-item",
  name: "Discard Setup Item",
  cost: 1,
  abilities: [
    {
      type: "activated",
      name: "SETUP",
      cost: {
        discardCards: 1,
        discardChosen: true,
      },
      effect: {
        type: "gain-lore",
        amount: 1,
        target: "CONTROLLER",
      },
    },
  ],
});

describe("Discarded Armor", () => {
  it("gives a chosen character of yours Resist +1 after you discarded a card this turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [discardFodder],
      play: [discardedArmor, discardSetupItem, armorTarget],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(discardSetupItem, {
        costs: { discardCards: [discardFodder] },
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().activateAbility(discardedArmor, {
        targets: [armorTarget],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getKeywordValue(armorTarget, "Resist")).toBe(1);
  });

  // CRD 4.4.3-4.4.4 + 6.7.2.1: the "If" clause is checked as the effect resolves, not to activate.
  it("can be activated with no effect when you did not discard a card this turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [discardFodder],
      play: [discardedArmor, armorTarget],
    });

    expect(testEngine.asPlayerOne().activateAbility(discardedArmor)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(discardedArmor)).toBe(true);
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(testEngine.asPlayerOne().getKeywordValue(armorTarget, "Resist") ?? 0).toBe(0);
  });
});
