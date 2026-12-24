import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { chernabogUnnaturalForce } from "./077-chernabog-unnatural-force";

const opponentCharacter = createMockCharacter({
  id: "chernabog-test-opp",
  name: "Opponent Character",
  cost: 3,
  strength: 2,
  willpower: 3,
  lore: 1,
});

const discardCharacter = createMockCharacter({
  id: "chernabog-test-discard",
  name: "Discard Character",
  cost: 2,
  strength: 1,
  willpower: 2,
  lore: 1,
});

const controllerDiscardCharacter = createMockCharacter({
  id: "chernabog-test-controller-discard",
  name: "Controller Discard Character",
  cost: 2,
  strength: 1,
  willpower: 2,
  lore: 1,
});

describe("Chernabog - Unnatural Force", () => {
  describe("DARK DANCE - When you play this character, you may shuffle chosen opposing character into their player's deck. If you do, that player may play a character from their discard for free.", () => {
    it("should shuffle chosen opposing character into their deck", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogUnnaturalForce],
          inkwell: chernabogUnnaturalForce.cost,
          deck: 5,
        },
        {
          play: [opponentCharacter],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();

      const bagEffects = testEngine.asPlayerOne().getBagEffects();
      expect(bagEffects.length).toBeGreaterThan(0);

      const bagId = bagEffects[0]!.id;
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(chernabogUnnaturalForce, {
          resolveOptional: true,
          targets: [opponentCharacter],
        }),
      ).toBeSuccessfulCommand();

      // Character should no longer be in play
      expect(testEngine.asPlayerTwo().getCardZone(opponentCharacter)).not.toBe("play");
    });

    it("should be optional - can decline the ability", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogUnnaturalForce],
          inkwell: chernabogUnnaturalForce.cost,
          deck: 5,
        },
        {
          play: [opponentCharacter],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();

      const bagEffects = testEngine.asPlayerOne().getBagEffects();
      expect(bagEffects.length).toBeGreaterThan(0);

      const bagId = bagEffects[0]!.id;
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(chernabogUnnaturalForce, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      // Character should still be in play
      expect(testEngine.asPlayerTwo().getCardZone(opponentCharacter)).toBe("play");
    });

    it("allows opponent to play a character from discard for free after shuffling (P1 — bugrep1OKSFvAtqfNuzlK2VZsbU / bugrepT9vmrCNgOi2UlSDJ3dcX_)", () => {
      // Player reports (gameIds mgtj99NxMQ_4u_L5oOBezox t9 and
      // mgjMTx9VGSgnCnPcedJZaAk t15): "Chernabog is not allowing my opponent
      // to play a card from their discard for free."
      //
      // The DARK DANCE sequence is:
      //   1. optional CONTROLLER: shuffle chosen opposing character into deck
      //   2. conditional if-you-do:
      //      then: optional OPPONENT: play character from discard for free
      //
      // Two engine gaps had to be closed:
      //   - shuffle-into-deck resolver must mark `lastEffectPerformed` so
      //     the `if-you-do` condition observes step 1's outcome.
      //   - the optional handler must suspend for OPPONENT-chooser inside a
      //     nested sequence and create a pending-effect targeted at the
      //     opponent's discard.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogUnnaturalForce],
          inkwell: chernabogUnnaturalForce.cost,
          deck: 5,
        },
        {
          play: [opponentCharacter],
          discard: [discardCharacter],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();

      const bagEffects = testEngine.asPlayerOne().getBagEffects();
      expect(bagEffects.length).toBeGreaterThan(0);

      // Controller accepts step 1 and targets the opposing character.
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(chernabogUnnaturalForce, {
          resolveOptional: true,
          targets: [opponentCharacter],
        }),
      ).toBeSuccessfulCommand();

      // Opposing character is shuffled into their deck.
      expect(testEngine.asPlayerTwo().getCardZone(opponentCharacter)).not.toBe("play");

      // Step 2 must now suspend for the opponent's choice — there should be a
      // pending action effect for player two.
      const pendingForOpponent = testEngine.asPlayerTwo().getPendingEffects();
      expect(pendingForOpponent.length).toBeGreaterThan(0);

      // Opponent accepts and plays the discard character for free.
      expect(
        testEngine.asPlayerTwo().resolveNextPending({
          resolveOptional: true,
          targets: [discardCharacter],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(discardCharacter)).toBe("play");
    });

    it("regression: offers the affected player's discard, not Chernabog controller's discard", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogUnnaturalForce],
          discard: [controllerDiscardCharacter],
          inkwell: chernabogUnnaturalForce.cost,
          deck: 5,
        },
        {
          play: [opponentCharacter],
          discard: [discardCharacter],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(chernabogUnnaturalForce, {
          resolveOptional: true,
          targets: [opponentCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getPendingEffects()).toHaveLength(1);
      expect(
        testEngine.asPlayerTwo().resolveNextPending({
          resolveOptional: true,
          targets: [discardCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(discardCharacter)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(controllerDiscardCharacter)).toBe("discard");
    });

    it("allows opponent to decline the play-from-discard offer", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogUnnaturalForce],
          inkwell: chernabogUnnaturalForce.cost,
          deck: 5,
        },
        {
          play: [opponentCharacter],
          discard: [discardCharacter],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();

      // Controller accepts step 1.
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(chernabogUnnaturalForce, {
          resolveOptional: true,
          targets: [opponentCharacter],
        }),
      ).toBeSuccessfulCommand();

      // Opponent declines step 2.
      expect(
        testEngine.asPlayerTwo().resolveNextPending({ resolveOptional: false }),
      ).toBeSuccessfulCommand();

      // Discard character stays in discard.
      expect(testEngine.asPlayerTwo().getCardZone(discardCharacter)).toBe("discard");
      expect(testEngine.asPlayerTwo().getPendingEffects()).toHaveLength(0);
    });

    it("should not trigger 'If you do' effect when ability is declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogUnnaturalForce],
          inkwell: chernabogUnnaturalForce.cost,
          deck: 5,
        },
        {
          play: [opponentCharacter],
          discard: [discardCharacter],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();

      const bagEffects = testEngine.asPlayerOne().getBagEffects();
      const bagId = bagEffects[0]!.id;

      // Decline the optional shuffle
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(chernabogUnnaturalForce, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      // Opponent should not have gotten a chance to play from discard
      expect(testEngine.asPlayerTwo().getCardZone(opponentCharacter)).toBe("play");
      expect(testEngine.asPlayerTwo().getCardZone(discardCharacter)).toBe("discard");
    });
  });

  it("may choose another character while an exerted Bodyguard is in play (CR 8.3.3 is about challenges only)", () => {
    const bodyguardCharacter = createMockCharacter({
      id: "chernabog-test-bodyguard",
      name: "Bodyguard Character",
      cost: 4,
      strength: 5,
      willpower: 5,
      lore: 1,
      abilities: [
        {
          type: "keyword",
          keyword: "Bodyguard",
        },
      ],
    });

    const protectedCharacter = createMockCharacter({
      id: "chernabog-test-protected",
      name: "Protected Character",
      cost: 3,
      strength: 2,
      willpower: 3,
      lore: 2,
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [chernabogUnnaturalForce],
        inkwell: chernabogUnnaturalForce.cost,
        deck: 5,
      },
      {
        play: [{ card: bodyguardCharacter, exerted: true }, protectedCharacter],
        deck: 5,
      },
    );

    expect(testEngine.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(chernabogUnnaturalForce, {
        resolveOptional: true,
        targets: [protectedCharacter],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(protectedCharacter)).toBe("deck");
    expect(testEngine.asPlayerTwo().getCardZone(bodyguardCharacter)).toBe("play");
  });
});
