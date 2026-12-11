import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { shift } from "../../../helpers/abilities/shift";
import { buckySquirrelSqueakTutor } from "./073-bucky-squirrel-squeak-tutor";
import { buckySquirrelSqueakTutorP1Promo } from "./p1-015-bucky-squirrel-squeak-tutor-promo";

const shiftBase = createMockCharacter({
  id: "bucky-shift-base",
  name: "Shift Base",
  version: "Base",
  cost: 1,
});

const floodborn = createMockCharacter({
  id: "bucky-floodborn",
  name: "Shift Base",
  version: "Flooded",
  cost: 4,
  classifications: ["Floodborn", "Hero"],
  abilities: [shift(2)],
});

const opponentCardA = createMockCharacter({ id: "bucky-opp-a", name: "Opponent A", cost: 1 });
const opponentCardB = createMockCharacter({ id: "bucky-opp-b", name: "Opponent B", cost: 1 });

describe("Bucky - Squirrel Squeak Tutor", () => {
  describe("SQUEAK - Whenever you play a Floodborn character, if you used Shift to play them, each opponent chooses and discards a card.", () => {
    it("makes each opponent choose and discard a card when a Floodborn is shifted in", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [buckySquirrelSqueakTutor, shiftBase], hand: [floodborn], inkwell: 2, deck: 3 },
        { hand: [opponentCardA, opponentCardB], deck: 3 },
      );
      const baseId = testEngine.findCardInstanceId(shiftBase, "play", "player_one");

      expect(
        testEngine
          .asPlayerOne()
          .playCard(floodborn, { cost: { cost: "shift", shiftTarget: baseId } } as any),
      ).toBeSuccessfulCommand();
      expect(testEngine.getCardsUnder(floodborn).length).toBe(1);
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getPendingEffects().length).toBe(1);
    });

    it("does nothing when the Floodborn is played without Shift", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [buckySquirrelSqueakTutor], hand: [floodborn], inkwell: floodborn.cost, deck: 3 },
        { hand: [opponentCardA, opponentCardB], deck: 3 },
      );

      expect(testEngine.asPlayerOne().playCard(floodborn)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getPendingEffects().length).toBe(0);
      expect(testEngine.asPlayerTwo().getZonesCardCount().hand).toBe(2);
    });

    it("the P1 promo printing behaves the same", () => {
      expect(buckySquirrelSqueakTutorP1Promo.abilities).toEqual(buckySquirrelSqueakTutor.abilities);

      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [buckySquirrelSqueakTutorP1Promo, shiftBase],
          hand: [floodborn],
          inkwell: 2,
          deck: 3,
        },
        { hand: [opponentCardA, opponentCardB], deck: 3 },
      );
      const baseId = testEngine.findCardInstanceId(shiftBase, "play", "player_one");

      expect(
        testEngine
          .asPlayerOne()
          .playCard(floodborn, { cost: { cost: "shift", shiftTarget: baseId } } as any),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerTwo().getPendingEffects().length).toBe(1);
    });
  });
});
