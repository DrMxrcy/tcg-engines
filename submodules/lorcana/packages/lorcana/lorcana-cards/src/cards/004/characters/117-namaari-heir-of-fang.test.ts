import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { namaariHeirOfFang } from "./117-namaari-heir-of-fang";

const defender = createMockCharacter({
  id: "namaari-test-defender",
  name: "Defender",
  cost: 2,
  strength: 2,
  willpower: 10,
  lore: 1,
});

const otherTarget = createMockCharacter({
  id: "namaari-test-other-target",
  name: "Other Target",
  cost: 2,
  strength: 1,
  willpower: 10,
  lore: 1,
});

const attacker = createMockCharacter({
  id: "namaari-test-attacker",
  name: "Attacker",
  cost: 3,
  strength: 3,
  willpower: 10,
  lore: 1,
});

describe("Namaari - Heir of Fang", () => {
  describe("TWO-WEAPON FIGHTING — During your turn, whenever this character deals damage to another character in a challenge, you may deal the same amount of damage to another chosen character.", () => {
    it("deals the same amount of damage to another chosen character when challenging", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: namaariHeirOfFang, isDrying: false }],
          deck: 1,
        },
        {
          play: [{ card: defender, exerted: true }, { card: otherTarget }],
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(namaariHeirOfFang, defender),
      ).toBeSuccessfulCommand();

      // Namaari's TWO-WEAPON FIGHTING triggers - resolve the optional bag effect with a target
      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(bagEffect).toBeDefined();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(namaariHeirOfFang, {
          targets: [otherTarget],
        }),
      ).toBeSuccessfulCommand();

      // Both defender and otherTarget should have taken damage equal to Namaari's strength (2)
      expect(testEngine.asPlayerOne().getDamage(defender)).toBe(namaariHeirOfFang.strength);
      expect(testEngine.asPlayerOne().getDamage(otherTarget)).toBe(namaariHeirOfFang.strength);
    });

    it("is optional - can decline the ability", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: namaariHeirOfFang, isDrying: false }],
          deck: 1,
        },
        {
          play: [{ card: defender, exerted: true }, { card: otherTarget }],
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(namaariHeirOfFang, defender),
      ).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(bagEffect).toBeDefined();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(namaariHeirOfFang, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      // Defender still took damage from the challenge, but otherTarget should not have
      expect(testEngine.asPlayerOne().getDamage(defender)).toBe(namaariHeirOfFang.strength);
      expect(testEngine.asPlayerOne().getDamage(otherTarget)).toBe(0);
    });

    it("cannot choose Namaari herself as 'another chosen character' (CR 6.1.6), but can choose the challenged character", () => {
      const ally = createMockCharacter({
        id: "namaari-test-ally",
        name: "Ally",
        cost: 2,
        strength: 1,
        willpower: 10,
      });
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: namaariHeirOfFang, isDrying: false }, { card: ally }],
          deck: 1,
        },
        {
          play: [{ card: defender, exerted: true }, { card: otherTarget }],
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(namaariHeirOfFang, defender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolveNextBag({ resolveOptional: true }),
      ).toBeSuccessfulCommand();

      const selectionContext = testEngine.asPlayerOne().getPendingEffects()[0]?.selectionContext;
      expect(selectionContext?.kind).toBe("target-selection");
      if (selectionContext?.kind !== "target-selection") {
        throw new Error("Expected TWO-WEAPON FIGHTING to publish a target-selection prompt");
      }
      const candidates = selectionContext.cardCandidateIds;
      const id = (card: typeof defender, owner: typeof PLAYER_ONE) =>
        testEngine.findCardInstanceId(card, "play", owner);

      expect(candidates).not.toContain(id(namaariHeirOfFang, PLAYER_ONE));
      expect(candidates).toContain(id(ally, PLAYER_ONE));
      expect(candidates).toContain(id(defender, PLAYER_TWO));
      expect(candidates).toContain(id(otherTarget, PLAYER_TWO));
      expect(candidates).toHaveLength(3);
    });

    it("does NOT trigger during opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: attacker, isDrying: false }],
          deck: 1,
        },
        {
          play: [{ card: namaariHeirOfFang, exerted: true }, { card: otherTarget }],
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(attacker, namaariHeirOfFang),
      ).toBeSuccessfulCommand();

      // No bag effects should be created since it's not Namaari's controller's turn
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(0);
    });
  });
});
