import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { simbaProtectiveCub } from "../../001";
import { goofyKnightForADay } from "../../002";
import { ladyDecisiveDog } from "../../008";
import { jujuMamaOdiesCompanion } from "./041-juju-mama-odies-companion";

// Willpower 5 so 3 damage is not lethal: playing a card runs the game-state
// check, which would banish a character whose damage equals its willpower.
const heavilyDamagedCharacter = createMockCharacter({
  id: "juju-mama-odies-companion-damaged",
  name: "Heavily Damaged Character",
  cost: 3,
  strength: 2,
  willpower: 5,
});

describe("Juju - Mama Odie's Companion", () => {
  describe("BEES' KNEES - When you play this character, move 1 damage counter from chosen character to chosen opposing character.", () => {
    it("moves 1 damage from a friendly character to an opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [jujuMamaOdiesCompanion],
          inkwell: jujuMamaOdiesCompanion.cost,
          play: [{ card: simbaProtectiveCub, damage: 2 }],
        },
        {
          play: [goofyKnightForADay],
        },
      );

      expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThan(0);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(jujuMamaOdiesCompanion, {
          targets: [simbaProtectiveCub, goofyKnightForADay],
        }),
      ).toBeSuccessfulCommand();

      // Exactly 1 damage should be moved (not "up to", so exactly 1)
      expect(testEngine.asPlayerOne().getDamage(simbaProtectiveCub)).toBe(1);
      expect(testEngine.asPlayerTwo().getDamage(goofyKnightForADay)).toBe(1);
    });

    it("moves exactly 1 damage even if source has more than 1 damage", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [jujuMamaOdiesCompanion],
          inkwell: jujuMamaOdiesCompanion.cost,
          play: [{ card: heavilyDamagedCharacter, damage: 3 }],
        },
        {
          play: [goofyKnightForADay],
        },
      );

      expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThan(0);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(jujuMamaOdiesCompanion, {
          targets: [heavilyDamagedCharacter, goofyKnightForADay],
        }),
      ).toBeSuccessfulCommand();

      // Only 1 damage should be moved (not all 3)
      expect(testEngine.asPlayerOne().getDamage(heavilyDamagedCharacter)).toBe(2);
      expect(testEngine.asPlayerTwo().getDamage(goofyKnightForADay)).toBe(1);
    });

    it("does not move damage if source has no damage", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [jujuMamaOdiesCompanion],
          inkwell: jujuMamaOdiesCompanion.cost,
          play: [simbaProtectiveCub],
        },
        {
          play: [goofyKnightForADay],
        },
      );

      expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThan(0);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(jujuMamaOdiesCompanion, {
          targets: [simbaProtectiveCub, goofyKnightForADay],
        }),
      ).toBeSuccessfulCommand();

      // No damage to move - source has none
      expect(testEngine.asPlayerOne().getDamage(simbaProtectiveCub)).toBe(0);
      expect(testEngine.asPlayerTwo().getDamage(goofyKnightForADay)).toBe(0);
    });
    it("resolves as a no-op when no opposing character is in play, so nothing moves", () => {
      // CR 1.2.3 / 6.1.2: with no opposing character to choose, the ability
      // resolves as much as it can (nothing moves).
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [jujuMamaOdiesCompanion],
          inkwell: jujuMamaOdiesCompanion.cost,
          play: [{ card: simbaProtectiveCub, damage: 1 }],
        },
        {
          play: [],
        },
      );

      expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();

      // Nothing can be chosen, so the ability fizzles as it resolves: no bag
      // item or pending choice is left for the bot (or a player) to answer.
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asServer().getState().G.pendingEffects ?? []).toHaveLength(0);
      expect(testEngine.asPlayerOne().getDamage(simbaProtectiveCub)).toBe(1);
    });
  });
});

describe("Juju - Mama Odie's Companion - no opposing character (BUG-92)", () => {
  // CR 1.2.3 / 6.1.2: with no opposing character to move the damage to, no
  // legal (from, to) pair exists; the mandatory ability does as much as it
  // can (nothing) and leaves neither a bag item nor a pending choice.
  const setup = (withSecondTrigger: boolean) => {
    const opponentItem = createMockItem({ id: "juju-bug92-item", name: "Opponent Item", cost: 1 });
    return LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [jujuMamaOdiesCompanion],
        inkwell: jujuMamaOdiesCompanion.cost,
        play: withSecondTrigger
          ? [{ card: simbaProtectiveCub, damage: 1 }, ladyDecisiveDog]
          : [{ card: simbaProtectiveCub, damage: 1 }],
      },
      { play: [opponentItem] },
    );
  };

  it("fizzles on play when the opponent has only an item in play", () => {
    const testEngine = setup(false);

    expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asServer().getState().G.pendingEffects ?? []).toHaveLength(0);
    expect(testEngine.asPlayerOne().getDamage(simbaProtectiveCub)).toBe(1);
  });

  it.each([
    ["an empty target list", { targets: [] }],
    ["no targets", undefined],
  ])(
    "lets the player resolve it with %s when it waits in the bag",
    (_label: string, params: { targets: never[] } | undefined) => {
      const testEngine = setup(true);

      expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(2);

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(jujuMamaOdiesCompanion, params),
      ).toBeSuccessfulCommand();
      expect(testEngine.asServer().getState().G.pendingEffects ?? []).toHaveLength(0);
      expect(testEngine.asPlayerOne().getBagCount()).toBeLessThanOrEqual(1);
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(ladyDecisiveDog),
        ).toBeSuccessfulCommand();
      }

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asServer().getState().G.pendingEffects ?? []).toHaveLength(0);
      expect(testEngine.asPlayerOne().getDamage(simbaProtectiveCub)).toBe(1);
    },
  );

  it("lets the bot resolve it when it waits in the bag", () => {
    const testEngine = setup(true);

    expect(testEngine.asPlayerOne().playCard(jujuMamaOdiesCompanion)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(2);

    for (let step = 0; step < 4 && testEngine.asPlayerOne().getBagCount() > 0; step += 1) {
      const result = testEngine.asServer().takeAutomatedActionForCurrentActor();
      expect(result.fallbackTaken).toBeUndefined();
      expect(result.finalResult.success).toBe(true);
    }

    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asServer().getState().G.pendingEffects ?? []).toHaveLength(0);
    expect(testEngine.asPlayerOne().getDamage(simbaProtectiveCub)).toBe(1);
  });
});
