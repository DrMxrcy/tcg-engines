import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { rayaKumandranRiderEnchanted } from "./214-raya-kumandran-rider-enchanted";
import { laughCanister } from "../../013/items/172-laugh-canister";

const exertedAlly = createMockCharacter({
  id: "raya-rider-enchanted-exerted-ally",
  name: "Exerted Ally",
  cost: 2,
});

const secondExertedAlly = createMockCharacter({
  id: "raya-rider-enchanted-second-exerted-ally",
  name: "Second Exerted Ally",
  cost: 2,
});

const inkCard = createMockCharacter({
  id: "raya-rider-enchanted-ink-card",
  name: "Ink Card",
  cost: 1,
  inkable: true,
});
const opponentInkCard = createMockCharacter({
  id: "raya-rider-enchanted-opponent-ink-card",
  name: "Opponent Ink Card",
  cost: 1,
  inkable: true,
});

describe("Raya - Kumandran Rider", () => {
  describe("COME ON, LET'S DO THIS - Once during your turn, whenever a card is put into your inkwell, you may ready another chosen character of yours. They can't quest for the rest of this turn.", () => {
    it("readies another chosen character of yours when you ink a card; it can't quest this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            rayaKumandranRiderEnchanted,
            { card: exertedAlly, exerted: true, isDrying: false },
          ],
          hand: [inkCard],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(rayaKumandranRiderEnchanted, {
          resolveOptional: true,
          targets: [exertedAlly],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(exertedAlly)).toBe(false);
      expect(testEngine.asPlayerOne().quest(exertedAlly)).not.toBeSuccessfulCommand();
    });

    it("the quest restriction ends with the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            rayaKumandranRiderEnchanted,
            { card: exertedAlly, exerted: true, isDrying: false },
          ],
          hand: [inkCard],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(rayaKumandranRiderEnchanted, {
          resolveOptional: true,
          targets: [exertedAlly],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().quest(exertedAlly)).toBeSuccessfulCommand();
    });

    it("a second card put into your inkwell the same turn has no effect", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            rayaKumandranRiderEnchanted,
            laughCanister,
            { card: exertedAlly, exerted: true, isDrying: false },
            { card: secondExertedAlly, exerted: true, isDrying: false },
          ],
          hand: [inkCard],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(rayaKumandranRiderEnchanted, {
          resolveOptional: true,
          targets: [exertedAlly],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(exertedAlly)).toBe(false);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 1, deck: 3 });

      // Laugh Canister puts the top card of your deck into your inkwell.
      expect(testEngine.asPlayerOne().activateAbility(laughCanister)).toBeSuccessfulCommand();
      testEngine.asPlayerTwo().resolveAllBagEffects({ resolveOptional: false });
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 2, deck: 2 });

      // CR 6.1.13: the once-per-turn ability already resolved, so a second card put
      // into the inkwell readies nothing, whether or not the engine still queues it.
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine.asPlayerOne().resolvePendingByCard(rayaKumandranRiderEnchanted, {
          resolveOptional: true,
          targets: [secondExertedAlly],
        });
      }
      expect(testEngine.asPlayerOne().isExerted(secondExertedAlly)).toBe(true);
    });

    it("does not trigger when the opponent inks a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            rayaKumandranRiderEnchanted,
            { card: exertedAlly, exerted: true, isDrying: false },
          ],
          deck: 3,
        },
        { hand: [opponentInkCard], deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().ink(opponentInkCard)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(0);
    });

    it("cannot ready Raya herself", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: rayaKumandranRiderEnchanted, exerted: true, isDrying: false }],
          hand: [inkCard],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(rayaKumandranRiderEnchanted, {
          resolveOptional: true,
          targets: [rayaKumandranRiderEnchanted],
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(rayaKumandranRiderEnchanted)).toBe(true);
    });
  });
});
