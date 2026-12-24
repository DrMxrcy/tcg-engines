import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { aresGodOfWar } from "./104-ares-god-of-war";
import { megaraSecretKeeper } from "./086-megara-secret-keeper";
import { blessedBagpipes } from "../items/101-blessed-bagpipes";

const topDeckCard = createMockCharacter({
  id: "ares-test-top-deck",
  name: "Top Deck Card",
  cost: 1,
});

const anotherCharacter = createMockCharacter({
  id: "ares-test-another-char",
  name: "Another Character",
  cost: 2,
  lore: 1,
});

describe("Ares - God of War", () => {
  describe("Reckless", () => {
    it("should have Reckless keyword", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [aresGodOfWar],
      });

      expect(testEngine.asPlayerOne()).toHaveKeyword({
        card: aresGodOfWar,
        keyword: "Reckless",
      });
    });
  });

  describe("CALL TO BATTLE - Once during your turn, whenever you put a card under one of your characters or locations, you may ready chosen character. If you do, that character can't quest for the rest of this turn.", () => {
    it("should trigger when a card is put under a character and ready chosen character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [aresGodOfWar, megaraSecretKeeper, anotherCharacter],
        hand: [blessedBagpipes],
        inkwell: blessedBagpipes.cost,
        deck: [topDeckCard],
      });

      // Exert another character
      const anotherCharId = testEngine.findCardInstanceId(anotherCharacter, "play", "p1");
      testEngine.asServer().manualExertCard(anotherCharId);
      expect(testEngine.asPlayerOne().isExerted(anotherCharacter)).toBe(true);

      // Play Blessed Bagpipes which triggers MCDUCK HEIRLOOM (puts card under Boost character)
      expect(testEngine.asPlayerOne().playCard(blessedBagpipes)).toBeSuccessfulCommand();

      // Resolve Bagpipes optional trigger - put top deck card under Megara (Boost character)
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          resolveOptional: true,
          targets: [megaraSecretKeeper],
        }),
      ).toBeSuccessfulCommand();

      // CALL TO BATTLE should now trigger
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      // Accept optional and target the exerted character to ready it
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          resolveOptional: true,
          targets: [anotherCharId],
        }),
      ).toBeSuccessfulCommand();

      // Character should be readied
      expect(testEngine.asPlayerOne().isExerted(anotherCharacter)).toBe(false);

      // Character should have cant-quest restriction for the rest of the turn
      expect(testEngine.asPlayerOne()).toHaveRestriction({
        card: anotherCharacter,
        restriction: "cant-quest",
      });
    });

    it("should be optional - can decline the trigger", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [aresGodOfWar, megaraSecretKeeper, anotherCharacter],
        hand: [blessedBagpipes],
        inkwell: blessedBagpipes.cost,
        deck: [topDeckCard],
      });

      // Exert another character
      const anotherCharId = testEngine.findCardInstanceId(anotherCharacter, "play", "p1");
      testEngine.asServer().manualExertCard(anotherCharId);

      // Play Blessed Bagpipes
      expect(testEngine.asPlayerOne().playCard(blessedBagpipes)).toBeSuccessfulCommand();

      // Resolve Bagpipes trigger
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          resolveOptional: true,
          targets: [megaraSecretKeeper],
        }),
      ).toBeSuccessfulCommand();

      // Decline CALL TO BATTLE
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: false }),
      ).toBeSuccessfulCommand();

      // Character should still be exerted
      expect(testEngine.asPlayerOne().isExerted(anotherCharacter)).toBe(true);
      // No restriction applied
      expect(testEngine.hasRestriction(anotherCharacter, "cant-quest")).toBe(false);
    });

    // CR 6.1.13.2: a "once" ability is used up only when it has fully resolved.
    it.each(["in the bag", "at the target prompt"])(
      "can trigger again after a decline %s",
      (where: string) => {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
          play: [aresGodOfWar, megaraSecretKeeper, anotherCharacter],
          hand: [blessedBagpipes, blessedBagpipes],
          inkwell: blessedBagpipes.cost * 2,
          deck: [topDeckCard, topDeckCard, topDeckCard],
        });
        const me = testEngine.asPlayerOne();
        const [first, second] = testEngine.getCardInstanceIdsInZone("hand", "player_one");
        const putCardUnderMegara = (bagpipes: string) => {
          expect(me.playCard(bagpipes)).toBeSuccessfulCommand();
          expect(
            me.resolveOnlyBag({ resolveOptional: true, targets: [megaraSecretKeeper] }),
          ).toBeSuccessfulCommand();
        };

        putCardUnderMegara(first!);
        expect(me.getBagCount()).toBe(1);
        if (where === "at the target prompt") {
          expect(me.resolveOnlyBag({ resolveOptional: true })).toBeSuccessfulCommand();
          expect(me.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
        } else {
          expect(me.resolveOnlyBag({ resolveOptional: false })).toBeSuccessfulCommand();
        }
        expect(me.getBagCount()).toBe(0);

        putCardUnderMegara(second!);
        expect(me.getBagCount()).toBe(1);
      },
    );
  });
});

const callToBattleOpponentAttacker = createMockCharacter({
  id: "ares-test-opponent-attacker",
  name: "Opponent Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

const callToBattleHider = createMockCharacter({
  id: "ares-test-hider",
  name: "Hider",
  cost: 2,
  strength: 1,
  willpower: 5,
  abilities: [
    {
      id: "ares-test-hider-1",
      name: "HIDE",
      type: "triggered",
      text: "Whenever this character is challenged, put the top card of your deck under this character.",
      trigger: { event: "challenged", on: "SELF", timing: "when" },
      effect: { type: "put-under", source: "top-of-deck", under: "self" },
    },
  ],
});

describe("Ares - God of War - CALL TO BATTLE during your turn gate", () => {
  // CR 6.1.13.1 / 6.1.13.6: "Once during your turn" applies only on its controller's turn.
  it("does not trigger when you put a card under one of your characters during an opponent's turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [aresGodOfWar, { card: callToBattleHider, exerted: true }], deck: 4 },
      { play: [callToBattleOpponentAttacker], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(callToBattleOpponentAttacker, callToBattleHider),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(callToBattleHider),
    ).toBeSuccessfulCommand();

    // A card went under Hider on the opponent's turn
    expect(testEngine.getCardsUnder(callToBattleHider).length).toBe(1);
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });
});
