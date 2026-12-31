import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { plutoDeterminedDefender } from "./014-pluto-determined-defender";
import { plutoFriendlyPooch } from "./021-pluto-friendly-pooch";
import { meridaWispConjurer } from "../../013/characters/050-merida-wisp-conjurer";
import { mickeyMouseTrumpeter } from "./172-mickey-mouse-trumpeter";

const characterToPlay = createMockCharacter({
  id: "trumpeter-target-char",
  name: "Character To Play",
  cost: 5,
  strength: 3,
  willpower: 3,
  lore: 1,
});

describe("Mickey Mouse - Trumpeter", () => {
  describe("SOUND THE CALL - {E}, 2 {I} - Play a character for free.", () => {
    it("activates ability to play a character for free from hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: mickeyMouseTrumpeter, isDrying: false }],
          hand: [characterToPlay],
          inkwell: mickeyMouseTrumpeter.cost + 2,
          deck: 1,
        },
        {
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(mickeyMouseTrumpeter, {
          targets: [characterToPlay],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(characterToPlay)).toBe("play");
      expect(testEngine.asPlayerOne().isExerted(mickeyMouseTrumpeter)).toBe(true);
    });

    it("plays a character for free without spending additional ink for the character cost", () => {
      const expensiveCharacter = createMockCharacter({
        id: "trumpeter-expensive-char",
        name: "Expensive Character",
        cost: 8,
        strength: 3,
        willpower: 3,
        lore: 1,
      });

      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: mickeyMouseTrumpeter, isDrying: false }],
          hand: [expensiveCharacter],
          inkwell: mickeyMouseTrumpeter.cost + 2,
          deck: 1,
        },
        {
          deck: 1,
        },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(mickeyMouseTrumpeter, {
          targets: [expensiveCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(expensiveCharacter)).toBe("play");
    });
  });
});

describe("Mickey Mouse - Trumpeter — official rulings (CHORE-121)", () => {
  it("ruling: Sound the Call can play a character with an ink-only Shift cost using Shift for free", () => {
    // Pluto - Determined Defender: Shift 5 {I}, an ink-only Shift cost.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: mickeyMouseTrumpeter, isDrying: false },
          { card: plutoFriendlyPooch, isDrying: false },
        ],
        hand: [plutoDeterminedDefender],
        inkwell: 2,
        deck: 1,
      },
      {
        deck: 1,
      },
    );
    const shiftBase = testEngine.findCardInstanceId(plutoFriendlyPooch, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(mickeyMouseTrumpeter, {
        targets: [plutoDeterminedDefender, shiftBase],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(plutoDeterminedDefender)).toBe("play");
    expect(testEngine.getCardsUnder(plutoDeterminedDefender)).toEqual([shiftBase]);
  });

  // Plan 409, CR 8.3.2: Bodyguard's choice exists however the character is played.
  for (const enterPlayExerted of [true, false]) {
    it(`the shifted character enters ${enterPlayExerted ? "exerted" : "ready"} as chosen`, () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: mickeyMouseTrumpeter, isDrying: false },
            { card: plutoFriendlyPooch, isDrying: false },
            meridaWispConjurer,
          ],
          hand: [plutoDeterminedDefender],
          inkwell: 2,
          deck: 2,
        },
        { deck: 1 },
      );
      const player = testEngine.asPlayerOne();
      const shiftBase = testEngine.findCardInstanceId(plutoFriendlyPooch, "play", PLAYER_ONE);

      expect(player.activateAbility(mickeyMouseTrumpeter)).toBeSuccessfulCommand();
      expect(player.getPendingEffects()[0]?.selectionContext).toMatchObject({
        playCardEntryModeCandidateIds: [
          testEngine.findCardInstanceId(plutoDeterminedDefender, "hand", PLAYER_ONE),
        ],
      });
      expect(
        player.resolveNextPending({
          targets: [plutoDeterminedDefender, shiftBase],
          enterPlayExerted,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.getCardsUnder(plutoDeterminedDefender)).toEqual([shiftBase]);
      expect(player.isExerted(plutoDeterminedDefender)).toBe(enterPlayExerted);
      // Merida - Wisp Conjurer triggers when a character of yours enters play exerted.
      expect(player.getBagCount()).toBe(enterPlayExerted ? 1 : 0);
    });
  }
});
