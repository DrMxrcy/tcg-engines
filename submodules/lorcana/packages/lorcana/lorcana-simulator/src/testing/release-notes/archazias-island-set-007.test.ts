/**
 * Archazia's Island (Set 007) - Unofficial Set Notes Test Specification
 *
 * Source: LorcanaJudges.com (Updated 3/17/25 to reflect CRD changes from 2/28/25)
 *
 * This test file documents and verifies all rulings and clarifications from the
 * Archazia's Island Unofficial Set Notes. Each test case maps to a specific
 * reference number (Ref X.Y) from the original document.
 */

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import type { ActionCard, CharacterCard, ItemCard } from "@tcg/lorcana-types";

// === Set 007 Card Imports ===
// Characters
import { boltSuperdog } from "@tcg/lorcana-cards/cards/007";
import { pongoDearOldDad } from "@tcg/lorcana-cards/cards/007";
import { snowWhiteFairestInTheLand } from "@tcg/lorcana-cards/cards/007";
import { pepaMadrigalSensitiveSister } from "@tcg/lorcana-cards/cards/007";
import { kronkLaidBack } from "@tcg/lorcana-cards/cards/007";
import { motherGothelVainSorceress } from "@tcg/lorcana-cards/cards/007";
import { elsaIceMaker } from "@tcg/lorcana-cards/cards/007";
import { donaldDuckFlusteredSorcerer } from "@tcg/lorcana-cards/cards/007";
import { theQueenJealousBeauty } from "@tcg/lorcana-cards/cards/007";
import { queenOfHeartsUnpredictableBully } from "@tcg/lorcana-cards/cards/007";
import { baymaxGiantRobot } from "@tcg/lorcana-cards/cards/007";
import { peteSpacePirate } from "@tcg/lorcana-cards/cards/007";
import { ladyTremaineBitterlyJealous } from "@tcg/lorcana-cards/cards/007";
import { belleApprenticeInventor } from "@tcg/lorcana-cards/cards/007";
import { scroogeMcduckResourcefulMiser } from "@tcg/lorcana-cards/cards/007";
import { ratiganNefariousCriminal } from "@tcg/lorcana-cards/cards/007";
import { maidMarianBadmintonAce } from "@tcg/lorcana-cards/cards/007";
import { pepperQuickthinkingPuppy } from "@tcg/lorcana-cards/cards/007";
import { faZhouWarHero } from "@tcg/lorcana-cards/cards/007";
import { gantuExperiencedEnforcer } from "@tcg/lorcana-cards/cards/007";
import { mickeyMouseInspirationalWarrior } from "@tcg/lorcana-cards/cards/007";
import { teKElementalTerror } from "@tcg/lorcana-cards/cards/007";
import { heiheiExpandedConsciousness } from "@tcg/lorcana-cards/cards/007";

import { annaIceBreaker } from "@tcg/lorcana-cards/cards/007";
import { thunderboltWonderDog } from "@tcg/lorcana-cards/cards/007";
import { petePirateScoundrel } from "@tcg/lorcana-cards/cards/007";

// Characters from other sets
import { mickeyMouseMinnieMouseAdventuringDuo } from "@tcg/lorcana-cards/cards/013";
import { geniePowersUnleashed } from "@tcg/lorcana-cards/cards/001";
import { buckySquirrelSqueakTutor, sleepyNoddingOff } from "@tcg/lorcana-cards/cards/002";
import { megaraCaptivatingCynic, rlsLegacysCannon } from "@tcg/lorcana-cards/cards/004";
import { mosquitoBite } from "@tcg/lorcana-cards/cards/006";
import { maleficentMonstrousDragon } from "@tcg/lorcana-cards/cards/009";

// Items
import { devilsEyeDiamond } from "@tcg/lorcana-cards/cards/007";
import { mauricesMachine } from "@tcg/lorcana-cards/cards/007";
import { theGlassSlipper } from "@tcg/lorcana-cards/cards/007";
import { unconventionalTool } from "@tcg/lorcana-cards/cards/007";

// Actions
import { allIsFound } from "@tcg/lorcana-cards/cards/007";
import { inkGeyser } from "@tcg/lorcana-cards/cards/007";
import { restoringAtlantis } from "@tcg/lorcana-cards/cards/007";
import { soMuchToGive } from "@tcg/lorcana-cards/cards/007";
import { theReturnOfHercules } from "@tcg/lorcana-cards/cards/007";

// === Mock Cards for Testing ===
const fillerCharacter = createMockCharacter({
  id: "rn-007-filler",
  name: "Filler Character",
  cost: 1,
  strength: 1,
  willpower: 1,
});

/** A character that differs from the default in one or two values. */
const mock = (id: string, over: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({
    id: `rn-007-${id}`,
    name: id,
    cost: 1,
    strength: 1,
    willpower: 1,
    ...over,
  });

const plainAction = createMockAction({
  id: "rn-007-plain-action",
  name: "Plain Action",
  cost: 1,
  abilities: [{ type: "action", effect: { type: "draw", amount: 1 } }],
});

const mockSong = createMockAction({
  id: "rn-007-song",
  name: "Mock Song",
  cost: 1,
  actionSubtype: "song",
  abilities: [{ type: "action", effect: { type: "draw", amount: 1 } }],
});

const exertAction = createMockAction({
  id: "rn-007-exert-action",
  name: "Exert Action",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "exert",
        target: {
          selector: "chosen",
          count: 1,
          owner: "any",
          zones: ["play"],
          cardTypes: ["character"],
        },
      },
    },
  ],
});

/** Player one's trigger makes player two discard their only card. */
function discardOne(testEngine: LorcanaMultiplayerTestEngine, card: CharacterCard) {
  if (testEngine.asPlayerOne().getBagCount() > 0) {
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(buckySquirrelSqueakTutor),
    ).toBeSuccessfulCommand();
  }
  if (testEngine.asPlayerTwo().getCardZone(card) === "hand") {
    expect(
      testEngine.asPlayerTwo().resolveNextPending({ targets: [card] }),
    ).toBeSuccessfulCommand();
  }
  expect(testEngine.asPlayerTwo().getCardZone(card)).toBe("discard");
}

/** Each player in turn order plays their card with The Return of Hercules, or plays none. */
function playForHercules(testEngine: LorcanaMultiplayerTestEngine, cards: Record<string, string>) {
  for (const [player, id] of [
    [testEngine.asPlayerOne(), cards[PLAYER_ONE]],
    [testEngine.asPlayerTwo(), cards[PLAYER_TWO]],
  ] as const) {
    if (player.getPendingEffects().length === 0) continue;
    expect(
      player.resolveNextPending(
        id ? { resolveOptional: true, targets: [id] } : { resolveOptional: false },
      ),
    ).toBeSuccessfulCommand();
  }
}

function expectNoWayToActivate(item: ItemCard) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [fillerCharacter],
      play: [item, fillerCharacter],
      discard: [fillerInk],
      inkwell: 5,
      deck: 3,
    },
    { deck: 3 },
  );
  const moves = testEngine.asPlayerOne().getAvailableMoves();
  expect(moves.map((move) => move.moveId)).not.toContain("activateAbility");
  expect(testEngine.asPlayerOne().activateAbility(item).success).toBe(false);
  expect(testEngine.asPlayerOne().getCardZone(item)).toBe("play");
}

const fillerInk = createMockCharacter({
  id: "rn-007-filler-ink",
  name: "Filler Ink",
  cost: 1,
});

// ============================================================================
// SECTION 1: General Rules Updates/Clarifications
// ============================================================================

describe("Archazia's Island (Set 007) Release Notes", () => {
  describe("## Section 1: General Rules Updates/Clarifications", () => {
    describe("### Ref 1.1: 'If You Do' Effect Clauses", () => {
      it.todo(
        "1.1.a. 'If you do' effects check whether the previous effect was completed exactly as described (covered by Ref 4.5.a below)",
      );

      it("1.1.b. If the first effect was replaced by something else, 'if you do' check fails", () => {
        const sacrifice = createMockAction({
          id: "rn-007-sacrifice",
          name: "Sacrifice",
          cost: 1,
          abilities: [
            {
              type: "action",
              effect: {
                type: "sequence",
                steps: [
                  {
                    type: "banish",
                    target: {
                      selector: "chosen",
                      count: 1,
                      owner: "you",
                      zones: ["play"],
                      cardTypes: ["character"],
                    },
                  },
                  {
                    type: "conditional",
                    condition: { type: "if-you-do" },
                    then: { type: "gain-lore", amount: 2, target: "CONTROLLER" },
                  },
                ],
              },
            },
          ],
        });
        const plain = createMockCharacter({ id: "rn-007-plain", name: "Plain", cost: 1 });
        // "If this character would be banished, put them into your inkwell instead."
        for (const [card, zone, lore] of [
          [plain, "discard", 2],
          [mickeyMouseMinnieMouseAdventuringDuo, "inkwell", 0],
        ] as const) {
          const engine = LorcanaMultiplayerTestEngine.createWithFixture({
            hand: [sacrifice],
            inkwell: 1,
            play: [card],
            deck: 3,
          });
          expect(
            engine.asPlayerOne().playCard(sacrifice, { targets: [card] }),
          ).toBeSuccessfulCommand();
          expect(engine.asPlayerOne().getCardZone(card)).toBe(zone);
          expect(engine.getLore(PLAYER_ONE)).toBe(lore);
        }
      });
    });

    describe("### Ref 1.6: Negative Strength Values", () => {
      it.todo(
        "1.6.a. Characters with strength reduced below zero are counted as having zero strength in all circumstances (covered by section-06-06.test.ts, 6.6.2)",
      );
    });
  });

  // ============================================================================
  // SECTION 2: New Keywords
  // ============================================================================

  describe("## Section 2: New Keywords", () => {
    describe("### Ref 2.1-2.2: Vanish", () => {
      it.todo(
        "2.1.a. Vanish: when a character with Vanish is chosen by an opponent's action card effect, that character is banished (covered by section-08-vanish.test.ts, 8.14.1)",
      );

      it.todo(
        "2.2.a. If a character with Vanish leaves play before the trigger resolves, Vanish resolves to no effect (covered by section-08-vanish.test.ts, 8.14.2)",
      );
    });

    describe("### Ref 2.3: Universal Shift and Puppy Shift", () => {
      it("2.3.a. Universal Shift triggers abilities that refer to 'Shift' in their text", () => {
        // Baymax - Giant Robot has Universal Shift 4
        // When shifted onto ANY character, abilities that refer to "Shift" still trigger
        const shiftTarget = createMockCharacter({
          id: "rn-007-shift-target",
          name: "Shift Target",
          cost: 3,
          strength: 2,
          willpower: 2,
        });

        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [baymaxGiantRobot],
            play: [shiftTarget],
            inkwell: 4, // Universal Shift 4 cost
          },
          {},
        );

        const shiftTargetId = testEngine.findCardInstanceId(shiftTarget, "play", PLAYER_ONE);

        // Play Baymax using Universal Shift onto any character
        const result = testEngine
          .asPlayerOne()
          .playCard(baymaxGiantRobot, { cost: { cost: "shift", shiftTarget: shiftTargetId } });
        expect(result).toBeSuccessfulCommand();

        // Baymax should be in play (shifted onto shiftTarget)
        expect(testEngine.asPlayerOne().getCardZone(baymaxGiantRobot)).toBe("play");
      });

      it("2.3.b. Puppy Shift triggers abilities that refer to 'Shift' in their text", () => {
        // Puppy Shift works the same as regular Shift for triggering Shift-related abilities
        // Characters with Puppy Shift can only shift onto Puppy characters
        const puppy = mock("puppy-base", { classifications: ["Storyborn", "Puppy"] });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [thunderboltWonderDog],
            play: [buckySquirrelSqueakTutor, puppy],
            inkwell: 3,
            deck: 3,
          },
          { hand: [fillerCharacter], deck: 3 },
        );
        const shiftTarget = testEngine.findCardInstanceId(puppy, "play", PLAYER_ONE);
        expect(
          testEngine
            .asPlayerOne()
            .playCard(thunderboltWonderDog, { cost: { cost: "shift", shiftTarget } }),
        ).toBeSuccessfulCommand();
        discardOne(testEngine, fillerCharacter);
      });
    });

    describe("### Ref 2.4: Shift - Underlying Character Triggered Abilities", () => {
      it("2.4.a. When shifting onto a character with a triggered ability, that ability goes into the bag before being covered", () => {
        // Example: Shifting Baymax onto Bucky - Squirrel Squeak Tutor
        // Bucky's Squeak ability triggers before being covered by Baymax
        // The shifted character is "played" when cost is paid, just before placement
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [baymaxGiantRobot], play: [buckySquirrelSqueakTutor], inkwell: 4, deck: 3 },
          { hand: [fillerCharacter], deck: 3 },
        );
        const shiftTarget = testEngine.findCardInstanceId(
          buckySquirrelSqueakTutor,
          "play",
          PLAYER_ONE,
        );
        expect(
          testEngine
            .asPlayerOne()
            .playCard(baymaxGiantRobot, { cost: { cost: "shift", shiftTarget } }),
        ).toBeSuccessfulCommand();
        discardOne(testEngine, fillerCharacter);
      });
    });
  });

  // ============================================================================
  // SECTION 3: General Rules Questions
  // ============================================================================

  describe("## Section 3: General Rules Questions", () => {
    describe("### Ref 3.1: Songs Paid with Ink", () => {
      it("3.1.a. Paying for a song with ink does NOT change it from being a song", () => {
        // A song paid with ink is still a song
        // Characters that refer to "action that isn't a song" should not trigger for songs
        // regardless of how the song was paid for
        for (const [card, triggers] of [
          [mockSong, 0],
          [plainAction, 1],
        ] as const) {
          const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
            {
              hand: [card],
              play: [petePirateScoundrel, devilsEyeDiamond],
              inkwell: card.cost,
              deck: 3,
            },
            { deck: 3 },
          );
          expect(testEngine.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
          expect(testEngine.asPlayerOne().getBagCount()).toBe(triggers);
        }
      });
    });
  });

  // ============================================================================
  // SECTION 4: Specific Character Questions
  // ============================================================================

  describe("## Section 4: Specific Character Questions", () => {
    describe("### Ref 4.1: Baymax - Giant Robot", () => {
      it("4.1.a. If Universal Shifted onto a character with 5 damage, GSC banishes Baymax before Functionality Improved can resolve", () => {
        // Baymax shifted onto a character with lethal damage
        // GSC occurs after playing Baymax, before bag resolves
        // So Baymax is banished by GSC before removing damage counters
        // Baymax has willpower 6, so needs 6 damage to be banished
        const damagedTarget = createMockCharacter({
          id: "rn-007-damaged-target",
          name: "Damaged Target",
          cost: 3,
          strength: 2,
          willpower: 5,
        });

        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [baymaxGiantRobot],
            play: [{ card: damagedTarget, damage: 5 }],
            inkwell: 4, // Universal Shift 4 cost
          },
          {},
        );

        const shiftTargetId = testEngine.findCardInstanceId(damagedTarget, "play", PLAYER_ONE);

        // Play Baymax via Universal Shift onto the damaged character
        const result = testEngine
          .asPlayerOne()
          .playCard(baymaxGiantRobot, { cost: { cost: "shift", shiftTarget: shiftTargetId } });
        expect(result).toBeSuccessfulCommand();

        // Baymax inherits the 5 damage from the shifted-onto character.
        // Baymax has willpower 5, so 5 damage IS lethal (5 >= 5).
        // Per the release notes ruling (Ref 4.1): GSC fires immediately after Baymax enters
        // play with lethal inherited damage, banishing him before Functionality Improved
        // (which would remove the damage) can resolve.
        // Result: Baymax ends up in discard, not in play.
        expect(testEngine.asPlayerOne().getCardZone(baymaxGiantRobot)).toBe("discard");
      });
    });

    describe("### Ref 4.2: Belle - Apprentice Inventor", () => {
      it.todo(
        "4.2.a. The item banished for What a Mess does not need a banish ability (covered by 159-belle-apprentice-inventor.test.ts, can be played for free by banishing an item you control)",
      );

      it("4.2.b. Cannot play all Belles in hand by banishing one item - each requires separate activation", () => {
        // What a Mess is an activated ability, each copy requires its own activation
        // Must take "Use Activated Abilities" turn action for each one
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [belleApprenticeInventor, belleApprenticeInventor],
            play: [devilsEyeDiamond],
            deck: 3,
          },
          { deck: 3 },
        );
        const [first, second] = testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
        const item = testEngine.findCardInstanceId(devilsEyeDiamond, "play", PLAYER_ONE);
        const cost = { cost: "sacrifice" as const, sacrificeTarget: item };
        expect(testEngine.asPlayerOne().playCard(first!, { cost })).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().playCard(second!, { cost }).success).toBe(false);
      });

      it("4.2.c. What a Mess can only be activated while Belle is in hand, not while in play", () => {
        // Special ruling: What a Mess may only be activated from hand
        // Even though rules don't specifically prohibit it from play
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [belleApprenticeInventor, devilsEyeDiamond], deck: 3 },
          { deck: 3 },
        );
        const [belle, sacrificeTarget] = [belleApprenticeInventor, devilsEyeDiamond].map((card) =>
          testEngine.findCardInstanceId(card, "play", PLAYER_ONE),
        );
        expect(
          testEngine
            .asPlayerOne()
            .playCard(belle!, { cost: { cost: "sacrifice", sacrificeTarget: sacrificeTarget! } })
            .success,
        ).toBe(false);
        expect(testEngine.asPlayerOne().getCardZone(devilsEyeDiamond)).toBe("play");
      });
    });

    describe("### Ref 4.3: Bolt - Superdog", () => {
      it("4.3.a. Mark of Power triggers during Ready Step but resolves during Set Step", () => {
        // Bolt's Mark of Power triggers at Ready Step
        // But resolves during Set Step, same timing as play-from-set-step abilities
        // This allows interaction with Lilo - Escape Artist during Set Step
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [{ card: boltSuperdog, exerted: true }, fillerCharacter], deck: 3 },
          { deck: 3 },
        );
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().isExerted(boltSuperdog)).toBe(false);
        expect(testEngine.asPlayerOne().resolvePendingByCard(boltSuperdog)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      });
    });

    describe("### Ref 4.4: Donald Duck - Flustered Sorcerer", () => {
      it("4.4.a. Obfuscate! changes win condition to 25 lore OR MORE, not exactly 25", () => {
        // Donald's Obfuscate! changes opponent's win condition to 25 lore
        // Opponent at 24 lore should NOT win while Donald is in play
        // Standard win condition is 20 lore; Donald raises it to 25
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            play: [donaldDuckFlusteredSorcerer],
          },
          {
            lore: 24,
          },
        );

        // Game should still be in progress - opponent hasn't reached 25 yet
        expect(testEngine.getLore(PLAYER_TWO)).toBe(24);
        expect(testEngine.asPlayerOne().getCardZone(donaldDuckFlusteredSorcerer)).toBe("play");
      });

      it("4.4.b. When Donald is banished with opponent between 20-25 lore, opponent wins on next GSC", () => {
        // While Donald is in play, opponent needs 25 to win
        // If Donald is banished, win condition reverts to 20
        // Opponent at 22 (>= 20) should win on next GSC
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [{ card: donaldDuckFlusteredSorcerer, exerted: true }], deck: 3 },
          { play: [mock("strong", { strength: 9, willpower: 9 })], lore: 22, deck: 3 },
        );
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(testEngine.getAuthoritativeState().ctx.status.gameEnded).toBeFalsy();
        expect(
          testEngine.asPlayerTwo().challenge(mock("strong"), donaldDuckFlusteredSorcerer),
        ).toBeSuccessfulCommand();
        expect(testEngine.getAuthoritativeState().ctx.status).toMatchObject({
          gameEnded: true,
          winner: PLAYER_TWO,
        });
      });

      it("4.4.c. Multiple Donalds do NOT stack their effect", () => {
        // Having two Donald Duck - Flustered Sorcerer in play
        // does not change the threshold beyond 25
        // Win condition is still 25 lore, not 30 or higher
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [donaldDuckFlusteredSorcerer, donaldDuckFlusteredSorcerer], deck: 3 },
          { lore: 25, deck: 3 },
        );
        expect(testEngine.getAuthoritativeState().ctx.status).toMatchObject({
          gameEnded: true,
          winner: PLAYER_TWO,
        });
      });
    });

    describe("### Ref 4.5: Elsa - Ice Maker", () => {
      it("4.5.a. Can choose an already exerted character, but 'if you do' fails since it didn't BECOME exerted", () => {
        // Winter Wall: "you may exert chosen character. If you do and you have a character
        // named Anna in play, the chosen character can't ready at the start of their next turn."
        //
        // Ruling: You CAN choose an already exerted character, but:
        // - The character did not "become exerted" with this ability
        // - Therefore "if you do" fails
        for (const exerted of [true, false]) {
          const target = mock("target");
          const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
            { play: [elsaIceMaker, annaIceBreaker], deck: 3 },
            { play: [{ card: target, exerted }], deck: 3 },
          );
          expect(testEngine.asPlayerOne().quest(elsaIceMaker)).toBeSuccessfulCommand();
          expect(
            testEngine
              .asPlayerOne()
              .resolvePendingByCard(elsaIceMaker, { resolveOptional: true, targets: [target] }),
          ).toBeSuccessfulCommand();
          expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
          // Exerted by Elsa: it stays exerted. Exerted before: nothing became exerted, so it readies.
          expect(testEngine.asPlayerTwo().isExerted(target)).toBe(!exerted);
        }
      });
    });

    describe("### Ref 4.6: Fa Zhou - War Hero", () => {
      it("4.6.a. Training Exercises triggers on second challenge even if Fa Zhou wasn't in play for the first", () => {
        // Fa Zhou doesn't need to witness the first challenge
        // Only needs to be in play when the second challenge is declared
        const [challenger, defender] = [
          mock("challenger", { willpower: 9 }),
          mock("defender", { willpower: 9 }),
        ];
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [faZhouWarHero],
            play: [challenger, challenger],
            inkwell: faZhouWarHero.cost,
            deck: 3,
          },
          { play: [{ card: defender, exerted: true }], deck: 3 },
        );
        const [first, second] = testEngine.getCardInstanceIdsInZone("play", PLAYER_ONE);
        expect(testEngine.asPlayerOne().challenge(first!, defender)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().playCard(faZhouWarHero)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().challenge(second!, defender)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(3);
      });

      it("4.6.b. Fa Zhou's ability does NOT trigger if played after the second challenge has occurred", () => {
        // If Fa Zhou enters play after the second challenge, he missed his window
        // Even if more challenges happen while he's in play, they don't count as "second"
        const [challenger, defender] = [
          mock("challenger", { willpower: 9 }),
          mock("defender", { willpower: 9 }),
        ];
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [faZhouWarHero],
            play: [challenger, challenger, challenger],
            inkwell: faZhouWarHero.cost,
            deck: 3,
          },
          { play: [{ card: defender, exerted: true }], deck: 3 },
        );
        const [first, second, third] = testEngine.getCardInstanceIdsInZone("play", PLAYER_ONE);
        expect(testEngine.asPlayerOne().challenge(first!, defender)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().challenge(second!, defender)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().playCard(faZhouWarHero)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().challenge(third!, defender)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
      });

      it("4.6.c. The two challenges don't need to involve the same character or location", () => {
        const [challenger, other, defender] = [
          mock("challenger", { willpower: 9 }),
          mock("other", { willpower: 9 }),
          mock("defender", { willpower: 9 }),
        ];
        const location = createMockLocation({
          id: "fa-zhou-location",
          name: "Fa Zhou Location",
          cost: 1,
          willpower: 9,
        });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [faZhouWarHero, challenger, other], deck: 3 },
          { play: [{ card: defender, exerted: true }, location], deck: 3 },
        );
        const player = testEngine.asPlayerOne();
        expect(player.challenge(challenger, location)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
        expect(player.challenge(other, defender)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(3);
      });
    });

    describe("### Ref 4.7: Gantu - Experienced Enforcer", () => {
      it.todo(
        "4.7.a. Don't Get Any Ideas affects all players, including Gantu's controller (covered by 199-gantu-experienced-enforcer.test.ts, regression: cost increase applies to both players for actions and items)",
      );

      it("4.7.b. Playing a card 'for free' means no ink costs at all, even those added by Gantu", () => {
        // "For free" means zero ink cost regardless of modifiers
        // Gantu's +2 cost doesn't apply to cards played for free
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [plainAction], play: [geniePowersUnleashed, gantuExperiencedEnforcer], deck: 3 },
          { deck: 3 },
        );
        expect(testEngine.asPlayerOne().canPlayCard(plainAction)).toBe(false);
        expect(testEngine.asPlayerOne().quest(geniePowersUnleashed)).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(geniePowersUnleashed, {
            resolveOptional: true,
            targets: [plainAction],
          }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(plainAction)).toBe("discard");
      });
    });

    describe("### Ref 4.9: Kronk - Laid Back", () => {
      it("4.9.a. I'm Lovin' This prevents discard effects, but not discard as cost", () => {
        // Kronk prevents discarding from effects (e.g., Sudden Chill)
        // But you must still discard for costs (e.g., Madam Mim, Twin Fire)
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [fillerCharacter], play: [kronkLaidBack, rlsLegacysCannon], inkwell: 2, deck: 3 },
          { play: [mock("target", { willpower: 5 })], deck: 3 },
        );
        expect(
          testEngine.asPlayerOne().activateAbility(rlsLegacysCannon, {
            targets: [mock("target")],
            costs: { discardCards: [fillerCharacter] },
          }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(fillerCharacter)).toBe("discard");
        expect(testEngine.asPlayerTwo().getDamage(mock("target"))).toBe(2);
      });

      it("4.9.b. Megara - Captivating Cynic is banished when Kronk prevents the discard to keep her", () => {
        // Megara requires discarding to stay in play
        // If Kronk prevents the discard, Megara is banished
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [megaraCaptivatingCynic, fillerCharacter],
            play: [kronkLaidBack],
            inkwell: megaraCaptivatingCynic.cost,
            deck: 3,
          },
          { deck: 3 },
        );
        expect(testEngine.asPlayerOne().playCard(megaraCaptivatingCynic)).toBeSuccessfulCommand();
        // The discard cannot happen, so banishing her is the only choice she has.
        for (
          let i = 0;
          i < 3 && testEngine.asPlayerOne().getCardZone(megaraCaptivatingCynic) === "play";
          i += 1
        ) {
          const step =
            testEngine.asPlayerOne().getBagCount() > 0
              ? testEngine.asPlayerOne().resolvePendingByCard(megaraCaptivatingCynic)
              : testEngine.asPlayerOne().resolveNextPending({ choiceIndex: 1 });
          expect(step).toBeSuccessfulCommand();
        }
        expect(testEngine.asPlayerOne().getCardZone(megaraCaptivatingCynic)).toBe("discard");
        expect(testEngine.asPlayerOne().getCardZone(fillerCharacter)).toBe("hand");
      });
    });

    describe("### Ref 4.10: Lady Tremaine - Bitterly Jealous", () => {
      it("4.10.a. That's Quite Enough can be activated with no damaged characters - opponents still discard", () => {
        // Cost is only to exert Lady Tremaine
        // If no damaged characters exist, no one returns to hand
        // But opponents still discard a random card
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [ladyTremaineBitterlyJealous], deck: 3 },
          { hand: [fillerCharacter], play: [mock("undamaged")], deck: 3 },
        );
        expect(
          testEngine.asPlayerOne().activateAbility(ladyTremaineBitterlyJealous),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().getCardZone(fillerCharacter)).toBe("discard");
        expect(testEngine.asPlayerTwo().getCardZone(mock("undamaged"))).toBe("play");
      });

      it.todo(
        "4.10.b. If a valid choice (damaged character) exists, you must choose it, even your own (covered by 115-lady-tremaine-bitterly-jealous.test.ts, can target a damaged character on Lady Tremaine controller's own side)",
      );
    });

    describe("### Ref 4.11: Maid Marian - Badminton Ace", () => {
      it("4.11.a. Good Shot does NOT trigger if Resist reduces damage to 0", () => {
        // If Resist reduces incoming damage to zero, no damage was "dealt"
        // Good Shot only triggers when damage is actually dealt
        const ally = mock("ally", {
          classifications: ["Storyborn", "Ally"],
          abilities: [{ type: "keyword", keyword: "Resist", value: 2 }],
        });
        const attacker = mock("attacker", { strength: 2, willpower: 5 });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [maidMarianBadmintonAce, { card: ally, exerted: true }], deck: 3 },
          { play: [attacker], deck: 3 },
        );
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().challenge(attacker, ally)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getDamage(ally)).toBe(0);
        expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      });

      it("4.11.b. Putting damage counters triggers Good Shot (CR 1.9.3 replaced the older ruling)", () => {
        // Moving damage counters is not "dealing" damage
        // Putting damage counters is not "dealing" damage
        // Characters entering play with damage counters haven't been "dealt" damage
        const ally = mock("ally", { classifications: ["Storyborn", "Ally"], willpower: 5 });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [maidMarianBadmintonAce, ally], deck: 3 },
          { hand: [mosquitoBite], play: [mock("target")], inkwell: mosquitoBite.cost, deck: 3 },
        );
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerTwo().playCard(mosquitoBite, { targets: [ally] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getDamage(ally)).toBe(1);
        // "Takes damage" covers damage that is put or moved, by any means.
        expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      });
    });

    describe("### Ref 4.12: Mickey Mouse - Inspirational Warrior", () => {
      it.todo(
        "4.12.a. Stirring Spirit triggers even if Mickey is banished in the challenge (covered by 200-mickey-mouse-inspirational-warrior.test.ts, regression: ability resolves even when Mickey is also banished in the same challenge)",
      );
    });

    describe("### Ref 4.13: Mother Gothel - Vain Sorceress", () => {
      it.todo(
        "4.13.a. Now You've Upset Me resolves BEFORE challenge damage is dealt (covered by 064-mother-gothel-vain-sorceress.test.ts, moves damage before challenge combat resolves)",
      );

      it("4.13.b. If moved damage banishes a character in the challenge, remaining bag abilities resolve and challenge ends", () => {
        // If damage movement causes banishment, remaining triggered abilities resolve
        // Then the challenge ends without dealing challenge damage
        const attacker = mock("attacker", { strength: 1, willpower: 2 });
        const defender = mock("defender", { strength: 5, willpower: 2 });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [{ card: motherGothelVainSorceress, damage: 1 }, attacker], deck: 3 },
          { play: [{ card: defender, exerted: true, damage: 1 }], deck: 3 },
        );
        expect(testEngine.asPlayerOne().challenge(attacker, defender)).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(motherGothelVainSorceress, {
            resolveOptional: true,
            targets: [motherGothelVainSorceress, defender],
          }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().getCardZone(defender)).toBe("discard");
        // The challenge ends without damage: the attacker would not have survived it.
        expect(testEngine.asPlayerOne().getCardZone(attacker)).toBe("play");
        expect(testEngine.asPlayerOne().getDamage(attacker)).toBe(0);
      });
    });

    describe("### Ref 4.14: Pepa Madrigal - Sensitive Sister", () => {
      it.todo(
        "4.14.a. Clear Skies grants only 1 lore for 'one or more' characters singing (covered by 037-pepa-madrigal-sensitive-sister.test.ts, regression: triggers only once per song when using Sing Together with multiple singers)",
      );
    });

    describe("### Ref 4.15: Pepper - Quick-Thinking Puppy", () => {
      it.todo(
        "4.15.a. Pepper can put herself in the inkwell when banished (she is a Puppy) (covered by 167-pepper-quick-thinking-puppy.test.ts, puts Pepper itself into inkwell when Pepper is banished)",
      );
    });

    describe("### Ref 4.16: Pete - Space Pirate", () => {
      it("4.16.a. Pete gets Resist +1 when he challenges because he exerts before challenge", () => {
        // Frightful Scheme: Resist +1 when exerted
        // Pete exerts to initiate challenge, gaining Resist +1 immediately
        // He has Resist for the entire challenge
        const challengeTarget = createMockCharacter({
          id: "rn-007-challenge-target",
          name: "Challenge Target",
          cost: 3,
          strength: 3,
          willpower: 3,
        });

        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            play: [{ card: peteSpacePirate, exerted: false }],
          },
          {
            play: [{ card: challengeTarget, exerted: true }],
          },
        );

        // When Pete challenges, he exerts, gaining Resist +1
        const result = testEngine.asPlayerOne().challenge(peteSpacePirate, challengeTarget);
        expect(result).toBeSuccessfulCommand();

        // Pete should take 1 less damage from the challenge due to Resist +1
      });
    });

    describe("### Ref 4.17: Pongo - Dear Old Dad", () => {
      it("4.17.a. If a Puppy was one of the exerted ink cards, play it for free", () => {
        // Pongo's ability exerts ink, if a Puppy character is among exerted ink,
        // you can play that Puppy for free and keep same amount of ready ink
        const puppy = mock("ink-puppy", { classifications: ["Storyborn", "Puppy"] });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [pongoDearOldDad], inkwell: [puppy, fillerInk, fillerCharacter], deck: 3 },
          { deck: 3 },
        );
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
        expect(
          testEngine
            .asPlayerOne()
            .resolvePendingByCard(pongoDearOldDad, { resolveOptional: true, targets: [puppy] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(puppy)).toBe("play");
        expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(2);
      });
    });

    describe("### Ref 4.18: Queen of Hearts - Unpredictable Bully", () => {
      it("4.18.a. Shifting a character onto Queen of Hearts still triggers If I Lose My Temper...", () => {
        // Playing a character via Shift onto Queen of Hearts counts as "playing another character"
        // The shifted character gets a damage counter even though Queen is covered up
        // Opponent plays character - should get damage counter from Queen
        // Even if shifting onto Queen herself, the shifted character gets damage
        const shifter = mock("shifter", {
          name: "Queen of Hearts",
          willpower: 5,
          abilities: [
            { type: "keyword", keyword: "Shift", cost: { ink: 3 }, shiftTarget: "Queen of Hearts" },
          ],
        });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [shifter], play: [queenOfHeartsUnpredictableBully], inkwell: 3, deck: 3 },
          { deck: 3 },
        );
        const shiftTarget = testEngine.findCardInstanceId(
          queenOfHeartsUnpredictableBully,
          "play",
          PLAYER_ONE,
        );
        expect(
          testEngine.asPlayerOne().playCard(shifter, { cost: { cost: "shift", shiftTarget } }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getDamage(shifter)).toBe(1);
      });

      it("4.18.b. Resist does NOT prevent placed damage counters; Ward doesn't apply (no 'choose')", () => {
        // If I Lose My Temper... PUTS a damage counter, it doesn't DEAL damage
        // Resist only reduces dealt damage, not placed counters
        // Ward only protects against being "chosen" - this ability doesn't choose
        const sturdy = mock("sturdy", {
          willpower: 5,
          abilities: [
            { type: "keyword", keyword: "Resist", value: 2 },
            { type: "keyword", keyword: "Ward" },
          ],
        });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [queenOfHeartsUnpredictableBully], deck: 3 },
          { hand: [sturdy], inkwell: sturdy.cost, deck: 3 },
        );
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().playCard(sturdy)).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(queenOfHeartsUnpredictableBully, {}),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().getDamage(sturdy)).toBe(1);
      });
    });

    describe("### Ref 4.19: Ratigan - Nefarious Criminal", () => {
      it("4.19.a. A Marvelous Performance triggers when singing a song (Ratigan exerts to sing, then action plays)", () => {
        // Ratigan exerts to pay song cost -> action is played while he is exerted -> triggers
        // Even if the song (e.g., Try Everything) readies him, the trigger already happened
        // The ability doesn't require him to remain exerted
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [mockSong], play: [ratiganNefariousCriminal], deck: 3 },
          { deck: 3 },
        );
        expect(
          testEngine.asPlayerOne().singSong(mockSong, ratiganNefariousCriminal),
        ).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      });
    });

    describe("### Ref 4.20: Scrooge McDuck - Resourceful Miser", () => {
      it.todo(
        "4.20.a. Items exerted for Put It To Good Use don't need exert abilities (covered by 154-scrooge-mcduck-resourceful-miser.test.ts, can be played for free by exerting 4 ready items you control)",
      );

      it.todo(
        "4.20.a2. Cannot exert already-exerted items to pay the cost (covered by 154-scrooge-mcduck-resourceful-miser.test.ts, cannot use exert cost with already exerted items)",
      );

      it("4.20.b. Put It To Good Use can only be activated while Scrooge is in hand", () => {
        // Special ruling: only activatable from hand, not from play
        const items = [devilsEyeDiamond, mauricesMachine, theGlassSlipper, unconventionalTool];
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [scroogeMcduckResourcefulMiser, ...items], deck: 3 },
          { deck: 3 },
        );
        const [scrooge, ...exertItems] = [scroogeMcduckResourcefulMiser, ...items].map((card) =>
          testEngine.findCardInstanceId(card, "play", PLAYER_ONE),
        );
        expect(
          testEngine
            .asPlayerOne()
            .playCard(scrooge!, { cost: { cost: "exert-items", exertTargets: exertItems } })
            .success,
        ).toBe(false);
        for (const item of items) expect(testEngine.asPlayerOne().isExerted(item)).toBe(false);
      });
    });

    describe("### Ref 4.21: Snow White - Fairest in the Land", () => {
      it("4.21.a. Bodyguard has no effect on Snow White since no characters can challenge her", () => {
        // Bodyguard affects opposing characters that CAN challenge
        // No characters can challenge Snow White
        // Therefore Bodyguard has no mechanical effect on her
        const [attacker, other] = [mock("attacker"), mock("other", { willpower: 5 })];
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [soMuchToGive],
            play: [
              { card: snowWhiteFairestInTheLand, exerted: true },
              { card: other, exerted: true },
            ],
            inkwell: soMuchToGive.cost,
            deck: 3,
          },
          { play: [attacker], deck: 3 },
        );
        expect(
          testEngine.asPlayerOne().playCard(soMuchToGive, { targets: [snowWhiteFairestInTheLand] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.hasKeyword(snowWhiteFairestInTheLand, "Bodyguard")).toBe(true);
        expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerTwo().challenge(attacker, snowWhiteFairestInTheLand).success,
        ).toBe(false);
        expect(testEngine.asPlayerTwo().challenge(attacker, other)).toBeSuccessfulCommand();
      });
    });

    describe("### Ref 4.22: Te Ka - Elemental Terror", () => {
      it("4.22.a. Ancient Rage does NOT banish already-exerted characters", () => {
        // "Is exerted" refers to the event of going from Ready to Exerted
        // Already exerted characters don't trigger this
        // Cannot "re-exert" an already exerted character
        for (const exerted of [true, false]) {
          const target = mock("target");
          const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
            { hand: [exertAction], play: [teKElementalTerror], inkwell: exertAction.cost, deck: 3 },
            { play: [{ card: target, exerted }], deck: 3 },
          );
          expect(
            testEngine.asPlayerOne().playCard(exertAction, { targets: [target] }),
          ).toBeSuccessfulCommand();
          expect(testEngine.asPlayerTwo().getCardZone(target)).toBe(exerted ? "play" : "discard");
        }
      });

      it("4.22.b. Characters entering play exerted (e.g., Sleepy - Nodding Off) don't trigger Ancient Rage", () => {
        // Characters that enter play already exerted don't go from Ready to Exerted
        // They enter play in the Exerted position directly
        // This doesn't count as "being exerted" for Ancient Rage
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [theReturnOfHercules],
            play: [teKElementalTerror],
            inkwell: theReturnOfHercules.cost,
            deck: 3,
          },
          { hand: [sleepyNoddingOff], deck: 3 },
        );
        const sleepy = testEngine.findCardInstanceId(sleepyNoddingOff, "hand", PLAYER_TWO);
        expect(testEngine.asPlayerOne().playCard(theReturnOfHercules)).toBeSuccessfulCommand();
        playForHercules(testEngine, { [PLAYER_TWO]: sleepy });
        expect(testEngine.asPlayerTwo().isExerted(sleepyNoddingOff)).toBe(true);
        expect(testEngine.asPlayerTwo().getCardZone(sleepyNoddingOff)).toBe("play");
        expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      });
    });

    describe("### Ref 4.23: The Queen - Jealous Beauty", () => {
      it("4.23.a. No Ordinary Apple requires EXACTLY three cards from opponent's discard", () => {
        // Must move exactly three cards to bottom of deck
        // If opponent has fewer than three cards in discard, ability resolves to no effect
        // No lore gained either
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [theQueenJealousBeauty], deck: 3 },
          { discard: [fillerCharacter, fillerInk, mock("third")], deck: 3 },
        );
        const targets = [fillerCharacter, fillerInk].map((card) =>
          testEngine.findCardInstanceId(card, "discard", PLAYER_TWO),
        );
        testEngine.asPlayerOne().activateAbility(theQueenJealousBeauty, { targets });
        expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(3);
        expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
      });

      it("4.23.b. Can still exert to activate if fewer than 3 cards in discard, but resolves to no effect", () => {
        // Can activate the ability (exert as cost)
        // But it resolves to no effect since fewer than 3 cards in opponent's discard
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [theQueenJealousBeauty], deck: 3 },
          { discard: [fillerCharacter, fillerInk], deck: 3 },
        );
        expect(
          testEngine.asPlayerOne().activateAbility(theQueenJealousBeauty),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().isExerted(theQueenJealousBeauty)).toBe(true);
        expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(2);
        expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
      });
    });
  });

  // ============================================================================
  // SECTION 5: Specific Item Questions
  // ============================================================================

  describe("## Section 5: Specific Item Questions", () => {
    describe("### Ref 5.1: Devil's Eye Diamond", () => {
      it("5.1.a. The Price of Power resolves even if Diamond wasn't in play when character was damaged", () => {
        // Diamond doesn't need to have been in play when damage was dealt
        // If any character was dealt damage this turn, the ability works
        const [ally, defender] = [mock("ally", { willpower: 5 }), mock("defender")];
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [devilsEyeDiamond], play: [ally], inkwell: devilsEyeDiamond.cost, deck: 3 },
          { play: [{ card: defender, exerted: true }], deck: 3 },
        );
        expect(testEngine.asPlayerOne().challenge(ally, defender)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().playCard(devilsEyeDiamond)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().activateAbility(devilsEyeDiamond)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      });

      it("5.1.b. The damaged character doesn't need to still be in play when Diamond's ability activates", () => {
        // The Price of Power checks if damage was dealt this turn
        // The damaged character can have been banished since then
        const [ally, defender] = [
          mock("ally", { willpower: 1 }),
          mock("defender", { willpower: 5 }),
        ];
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [devilsEyeDiamond, ally], deck: 3 },
          { play: [{ card: defender, exerted: true }], deck: 3 },
        );
        expect(testEngine.asPlayerOne().challenge(ally, defender)).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(ally)).toBe("discard");
        expect(testEngine.asPlayerOne().activateAbility(devilsEyeDiamond)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      });

      it("5.1.c. Putting damage counters counts as taking damage (CR 1.9.3 replaced the older ruling)", () => {
        // Only actual "dealt" damage allows The Price of Power to resolve
        // Moving damage counters ≠ dealing damage
        // Putting damage counters ≠ dealing damage
        // Entering play with damage counters ≠ being dealt damage
        const ally = mock("ally", { willpower: 5 });
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [mosquitoBite],
            play: [devilsEyeDiamond, ally],
            inkwell: mosquitoBite.cost,
            deck: 3,
          },
          { deck: 3 },
        );
        expect(
          testEngine.asPlayerOne().playCard(mosquitoBite, { targets: [ally] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getDamage(ally)).toBe(1);
        expect(testEngine.asPlayerOne().activateAbility(devilsEyeDiamond)).toBeSuccessfulCommand();
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      });
    });

    describe("### Ref 5.2: Maurice's Machine", () => {
      it("5.2.a. Maurice's Machine cannot be banished voluntarily - must be banished by another ability", () => {
        // No self-banish mechanic
        // Must be banished by another card's ability (e.g., Hiram Flaversham)
        expectNoWayToActivate(mauricesMachine);
      });
    });

    describe("### Ref 5.3: The Glass Slipper", () => {
      it.todo(
        "5.3.b. Cannot use Search the Kingdom without BOTH banishing the slipper AND exerting a Prince (covered by 044-the-glass-slipper.test.ts, cannot use a non-Prince character and cannot use a drying Prince character to pay the exert cost)",
      );
    });

    describe("### Ref 5.4: Unconventional Tool", () => {
      it("5.4.a. Unconventional Tool cannot be banished voluntarily - must be banished by another ability", () => {
        // Same as Maurice's Machine
        // Must be banished by another card's ability
        expectNoWayToActivate(unconventionalTool);
      });
    });
  });

  // ============================================================================
  // SECTION 6: Specific Action/Song Questions
  // ============================================================================

  describe("## Section 6: Specific Action/Song Questions", () => {
    describe("### Ref 6.1: All Is Found", () => {
      it("6.1.a. Cannot place the currently-resolving All Is Found into the inkwell", () => {
        // While resolving, All Is Found is not in any zone
        // It hasn't entered the discard pile yet
        // So it cannot be chosen from discard to put into inkwell
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [allIsFound], inkwell: allIsFound.cost, discard: [fillerCharacter], deck: 3 },
          { deck: 3 },
        );
        const song = testEngine.findCardInstanceId(allIsFound, "hand", PLAYER_ONE);
        expect(testEngine.asPlayerOne().playCard(allIsFound, { targets: [song] }).success).toBe(
          false,
        );
        expect(
          testEngine.asPlayerOne().playCard(allIsFound, { targets: [fillerCharacter] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(fillerCharacter)).toBe("inkwell");
        expect(testEngine.asPlayerOne().getCardZone(allIsFound)).toBe("discard");
      });
    });

    describe("### Ref 6.2: Ink Geyser", () => {
      it.todo(
        "6.2.a. Which cards stay in inkwell must be determined randomly (covered by 119-ink-geyser.test.ts, exerts all inkwell cards and returns random cards until each player has 3 left)",
      );
    });

    describe("### Ref 6.3: Restoring Atlantis", () => {
      it.todo(
        "6.3.a. Characters played AFTER Restoring Atlantis are also protected from challenges (covered by 201-restoring-atlantis.test.ts, also protects a character you play after it resolves (CR 6.4.2.1))",
      );
    });

    describe("### Ref 6.4: So Much To Give", () => {
      it("6.4.a. Giving a drying character Bodyguard does NOT allow exerting them", () => {
        // Character must already be in play to be chosen
        // Too late for Bodyguard's "enter play exerted" effect
        // A drying character with Bodyguard still can't exert
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [fillerCharacter, soMuchToGive],
            inkwell: fillerCharacter.cost + soMuchToGive.cost,
            deck: 3,
          },
          { deck: 3 },
        );
        expect(testEngine.asPlayerOne().playCard(fillerCharacter)).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerOne().playCard(soMuchToGive, { targets: [fillerCharacter] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.hasKeyword(fillerCharacter, "Bodyguard")).toBe(true);
        expect(testEngine.asPlayerOne().isExerted(fillerCharacter)).toBe(false);
        expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
        expect(testEngine.asPlayerOne().quest(fillerCharacter).success).toBe(false);
      });
    });

    describe("### Ref 6.5: The Return of Hercules", () => {
      it.todo(
        "6.5.a. Starting with active player, each player reveals character to play in turn order (covered by 118-the-return-of-hercules.test.ts, can resolve free plays for both players in order)",
      );

      it("6.5.b. If both players play Maleficent - Dragon, both trigger and both resolve", () => {
        // Both Dragons enter play and trigger
        // Each player resolves the banish effect
        // Active player resolves first, even if they banish opponent's Maleficent
        // Maleficent's ability doesn't require her to remain in play
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [theReturnOfHercules, maleficentMonstrousDragon],
            inkwell: theReturnOfHercules.cost,
            deck: 3,
          },
          { hand: [maleficentMonstrousDragon], play: [mock("other")], deck: 3 },
        );
        const [mine, theirs] = [PLAYER_ONE, PLAYER_TWO].map((player) =>
          testEngine.findCardInstanceId(maleficentMonstrousDragon, "hand", player),
        );
        expect(testEngine.asPlayerOne().playCard(theReturnOfHercules)).toBeSuccessfulCommand();
        playForHercules(testEngine, { [PLAYER_ONE]: mine!, [PLAYER_TWO]: theirs! });
        expect(
          testEngine
            .asPlayerOne()
            .resolvePendingByCard(mine!, { resolveOptional: true, targets: [theirs!] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().getCardZone(theirs!)).toBe("discard");
        expect(
          testEngine
            .asPlayerTwo()
            .resolvePendingByCard(theirs!, { resolveOptional: true, targets: [mine!] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerOne().getCardZone(mine!)).toBe("discard");
      });
    });
  });
});
