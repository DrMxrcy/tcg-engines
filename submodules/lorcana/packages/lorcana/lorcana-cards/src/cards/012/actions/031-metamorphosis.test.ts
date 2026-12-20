import { describe, expect, it } from "bun:test";
import type { CharacterCard } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { shift } from "../../../helpers/abilities/shift";
import { mrsIncredibleCreatedByTheVine } from "../../013/characters/051-mrs-incredible-created-by-the-vine";
import { metamorphosis } from "./031-metamorphosis";
import { omnidroidV8 } from "../characters/173-omnidroid-v8";
import { omnidroidV9 } from "../characters/184-omnidroid-v9";
import { woodyBuzzLightyearBestBuddies } from "../../013/characters/028-woody-buzz-lightyear-best-buddies";

const shiftTarget = createMockCharacter({
  id: "metamorphosis-shift-target",
  name: "Shiftable Hero",
  cost: 3,
  strength: 2,
  willpower: 4,
  lore: 1,
});

const shiftableCharacter = createMockCharacter({
  id: "metamorphosis-shifter",
  name: "Shiftable Hero",
  version: "Upgraded",
  cost: 5,
  strength: 4,
  willpower: 5,
  lore: 2,
  abilities: [shift(3)],
});

const nonShiftCharacter = createMockCharacter({
  id: "metamorphosis-non-shift",
  name: "Non-Shift Character",
  cost: 3,
  strength: 2,
  willpower: 4,
  lore: 1,
  abilities: [],
});

// Same name as `shiftTarget` so a regression that rejects Metamorphosis only
// because the base is missing wouldn't pass the release-notes-ruling test —
// a same-name in-play base IS available, the discard card just lacks Shift.
const nonShiftSameNameAsBase = createMockCharacter({
  id: "metamorphosis-non-shift-same-name",
  name: "Shiftable Hero",
  cost: 3,
  strength: 2,
  willpower: 4,
  lore: 1,
  abilities: [],
});

const otherShiftBase = createMockCharacter({
  id: "metamorphosis-other-shift-base",
  name: "Other Hero",
  cost: 2,
});

const otherShifter = createMockCharacter({
  id: "metamorphosis-other-shifter",
  name: "Other Hero",
  version: "Upgraded",
  cost: 4,
  abilities: [shift(2)],
});

describe("Metamorphosis", () => {
  // CR 4.3.6: "the next character you shift" (Mrs. Incredible - TORRENT) is used up by a
  // character shifted for free through Metamorphosis, so the next Shift pays full cost.
  it("uses up a pending next-shift discount on the character it shifts", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis, otherShifter],
      inkwell: metamorphosis.cost + 1,
      discard: [shiftableCharacter],
      play: [{ card: mrsIncredibleCreatedByTheVine, isDrying: false }, shiftTarget, otherShiftBase],
      deck: 3,
    });

    expect(testEngine.asPlayerOne().quest(mrsIncredibleCreatedByTheVine)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().playCard(metamorphosis, {
        targets: [shiftableCharacter, shiftTarget],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(shiftableCharacter)).toBe("play");

    // 1 ink left: Shift 2 is only payable if the TORRENT discount were still pending.
    const otherShiftTarget = testEngine.findCardInstanceId(otherShiftBase, "play");
    expect(
      testEngine
        .asPlayerOne()
        .playCard(otherShifter, { cost: { cost: "shift", shiftTarget: otherShiftTarget } }),
    ).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(otherShifter)).toBe("hand");
  });

  it("does NOT offer non-Shift characters in discard as targets (BUG-11 regression)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis],
      inkwell: metamorphosis.cost,
      discard: [nonShiftCharacter],
    });

    // No valid targets — effect resolves without a pending selection
    expect(testEngine.asPlayerOne().playCard(metamorphosis)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(nonShiftCharacter)).toBe("discard");
    expect(testEngine.asPlayerOne()).toHavePendingEffectCount(0);
  });

  it("shifts a character from discard onto a matching in-play character for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis],
      inkwell: metamorphosis.cost,
      discard: [shiftableCharacter],
      play: [shiftTarget],
    });

    const playResult = testEngine.asPlayerOne().playCard(metamorphosis, {
      targets: [shiftableCharacter, shiftTarget],
    });

    expect(playResult).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(shiftableCharacter)).toBe("play");
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({
      discard: 1,
      play: 1,
    });
  });

  it("shifts Omnidroid V.9 from discard onto Omnidroid V.8", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis],
      inkwell: metamorphosis.cost,
      discard: [omnidroidV9],
      play: [omnidroidV8],
    });

    expect(
      testEngine.asPlayerOne().playCard(metamorphosis, {
        targets: [omnidroidV9, omnidroidV8],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(omnidroidV9)).toBe("play");
    expect(testEngine.asPlayerOne()).toHaveCardsUnder({ card: omnidroidV9, count: 1 });
  });

  it("shifts Woody & Buzz Lightyear from discard onto a Buzz Lightyear base (Small Buzz report)", () => {
    // bugrepCYdgo7u_ZUyZ9Z7Lvbg3y — duo Shift 5 onto Woody or Buzz Lightyear via Metamorphosis
    const smallBuzz = createMockCharacter({
      id: "metamorphosis-small-buzz",
      name: "Buzz Lightyear",
      version: "Space Ranger",
      cost: 2,
      strength: 3,
      willpower: 3,
      lore: 1,
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis],
      inkwell: metamorphosis.cost,
      discard: [woodyBuzzLightyearBestBuddies],
      play: [smallBuzz],
    });

    expect(
      testEngine.asPlayerOne().playCard(metamorphosis, {
        targets: [woodyBuzzLightyearBestBuddies, smallBuzz],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(woodyBuzzLightyearBestBuddies)).toBe("play");
    expect(testEngine.asPlayerOne()).toHaveCardsUnder({
      card: woodyBuzzLightyearBestBuddies,
      count: 1,
    });
  });

  describe("release notes ruling", () => {
    it("cannot resolve when no character with Shift is in discard, even with a same-name base in play", () => {
      // Q&A: A character must have the Shift keyword to be played by
      // Metamorphosis. Use a same-name pair (discard card and in-play base
      // share the name "Shiftable Hero") so the ONLY missing piece is the
      // Shift keyword — this rules out "no matching base" as the failure
      // reason and isolates the release-note ruling.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [metamorphosis],
        inkwell: metamorphosis.cost,
        discard: [nonShiftSameNameAsBase],
        play: [shiftTarget],
      });

      expect(testEngine.asPlayerOne().playCard(metamorphosis)).toBeSuccessfulCommand();

      // No valid shift target — the non-Shift card stays in discard, even
      // though a same-name in-play base exists.
      expect(testEngine.asPlayerOne().getCardZone(nonShiftSameNameAsBase)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHavePendingEffectCount(0);
    });

    it("cannot resolve when no valid in-play shift base exists for the Shift character in discard", () => {
      // Q&A: Even if the discard contains a Shift character, you also need
      // an in-play character to shift it onto. With no base in play, the
      // effect should not move the Shift card into play.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [metamorphosis],
        inkwell: metamorphosis.cost,
        discard: [shiftableCharacter],
        // No matching base in play.
      });

      expect(testEngine.asPlayerOne().playCard(metamorphosis)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(shiftableCharacter)).toBe("discard");
    });
  });

  it("auto-selects the only valid shift base when no explicit shift target is provided", () => {
    // Regression for BUG-004: when there is exactly one legal in-play base for the
    // Shift character in discard, the effect should auto-select it rather than failing.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis],
      inkwell: metamorphosis.cost,
      discard: [shiftableCharacter],
      play: [shiftTarget],
    });

    // No explicit targets — mirrors the real-game scenario where the player just
    // plays Metamorphosis without being asked to pick a separate shift target.
    const playResult = testEngine.asPlayerOne().playCard(metamorphosis, {
      targets: [shiftableCharacter],
    });

    expect(playResult).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(shiftableCharacter)).toBe("play");
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({
      discard: 1,
      play: 1,
    });
  });
  // CR 1.8.1, 4.3.3, 6.7.9: a character shifted by Metamorphosis onto a base whose
  // damage reaches its willpower was still played; its own "when you play this
  // character" trigger is added before the game state check banishes it (BUG-136).
  describe("lethal Shift (BUG-136)", () => {
    const shifterWithPlayTrigger = createMockCharacter({
      id: "metamorphosis-lethal-shifter",
      name: "Shiftable Hero",
      version: "Fragile",
      cost: 5,
      strength: 2,
      willpower: 3,
      lore: 1,
      abilities: [
        shift(3),
        {
          id: "metamorphosis-lethal-shifter-play",
          type: "triggered",
          text: "When you play this character, gain 1 lore.",
          trigger: { event: "play", on: "SELF", timing: "when" },
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        } as unknown as NonNullable<CharacterCard["abilities"]>[number],
      ],
    });

    for (const baseDamage of [3, 0]) {
      const lethal = baseDamage >= 3;
      it(`${lethal ? "lethal" : "non-lethal"} inherited damage: the shifted character's own play trigger fires`, () => {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [metamorphosis],
          inkwell: metamorphosis.cost,
          discard: [shifterWithPlayTrigger],
          play: [{ card: shiftTarget, damage: baseDamage }],
          deck: 2,
        });

        expect(
          testEngine.asPlayerOne().playCard(metamorphosis, {
            targets: [shifterWithPlayTrigger, shiftTarget],
          }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(shifterWithPlayTrigger)).toBe(
          lethal ? "discard" : "play",
        );
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      });
    }
  });
});
