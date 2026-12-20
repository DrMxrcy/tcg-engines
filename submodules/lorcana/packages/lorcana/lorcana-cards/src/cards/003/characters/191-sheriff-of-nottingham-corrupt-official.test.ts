import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { sheriffOfNottinghamCorruptOfficial } from "./191-sheriff-of-nottingham-corrupt-official";
import { suddenChill } from "../../001/actions/098-sudden-chill";
import { aWholeNewWorld } from "../../001/actions/195-a-whole-new-world";

const opposingCharacter = createMockCharacter({
  id: "sheriff-co-opposing-char",
  name: "Opposing Character",
  cost: 2,
  strength: 3,
  willpower: 3,
  lore: 1,
});

const discardFodder = createMockCharacter({
  id: "sheriff-co-discard-fodder",
  name: "Discard Fodder",
  cost: 1,
});

describe("Sheriff of Nottingham - Corrupt Official", () => {
  describe("TAXES SHOULD HURT - Whenever you discard a card, you may deal 1 damage to chosen opposing character.", () => {
    it("deals 1 damage to a chosen opposing character when the controller discards via Sudden Chill", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [suddenChill],
          inkwell: suddenChill.cost,
          play: [opposingCharacter],
        },
        {
          play: [sheriffOfNottinghamCorruptOfficial],
          hand: [discardFodder],
        },
      );

      expect(testEngine.asPlayerOne().playCard(suddenChill)).toBeSuccessfulCommand();

      const discardFodderId = testEngine.findCardInstanceId(discardFodder, "hand", "player_two");
      expect(
        testEngine.asPlayerTwo().resolveNextPending({
          targets: [discardFodderId],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(discardFodder)).toBe("discard");
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(1);

      const [bagEffect] = testEngine.asPlayerTwo().getBagEffects();
      expect(
        testEngine.asPlayerTwo().resolvePendingByCard(sheriffOfNottinghamCorruptOfficial),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().resolveNextPending({
          targets: [opposingCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(opposingCharacter)).toBe(1);
    });

    it("can decline the optional damage ability", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [suddenChill],
          inkwell: suddenChill.cost,
          play: [opposingCharacter],
        },
        {
          play: [sheriffOfNottinghamCorruptOfficial],
          hand: [discardFodder],
        },
      );

      expect(testEngine.asPlayerOne().playCard(suddenChill)).toBeSuccessfulCommand();

      const discardFodderId = testEngine.findCardInstanceId(discardFodder, "hand", "player_two");
      expect(
        testEngine.asPlayerTwo().resolveNextPending({
          targets: [discardFodderId],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(discardFodder)).toBe("discard");
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(1);

      const [bagEffect] = testEngine.asPlayerTwo().getBagEffects();
      expect(
        testEngine
          .asPlayerTwo()
          .resolvePendingByCard(sheriffOfNottinghamCorruptOfficial, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(opposingCharacter)).toBe(0);
    });

    // RULING FAILS (CHORE-121, BUG-170): engine batches the 7 simultaneous discards into one Taxes Should Hurt trigger (triggerAmount 7), so only 1 damage is dealt
    it.skip("ruling: discarding 7 cards at once with A Whole New World lets Taxes Should Hurt deal 7 damage", () => {
      const sturdyOpponent = createMockCharacter({
        id: "sheriff-co-sturdy-opponent",
        name: "Sturdy Opponent",
        cost: 5,
        strength: 1,
        willpower: 10,
      });
      const handFillers = Array.from({ length: 7 }, (_, index) =>
        createMockCharacter({
          id: `sheriff-co-hand-filler-${index}`,
          name: `Hand Filler ${index}`,
          cost: 1,
        }),
      );
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [aWholeNewWorld, ...handFillers],
          inkwell: aWholeNewWorld.cost,
          play: [sheriffOfNottinghamCorruptOfficial],
          deck: 10,
        },
        {
          play: [sturdyOpponent],
          deck: 10,
        },
      );

      expect(testEngine.asPlayerOne().playCard(aWholeNewWorld)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(7);

      const bagIds = testEngine
        .asPlayerOne()
        .getBagEffects()
        .map((bagEffect) => bagEffect.id);
      for (const bagId of bagIds) {
        expect(
          testEngine.asPlayerOne().resolveBag(bagId, {
            resolveOptional: true,
            targets: [sturdyOpponent],
          }),
        ).toBeSuccessfulCommand();
      }

      expect(testEngine.asPlayerTwo().getDamage(sturdyOpponent)).toBe(7);
    });
  });
});
