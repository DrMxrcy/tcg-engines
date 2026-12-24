import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { maleficentFormidableQueen } from "./035-maleficent-formidable-queen";
import { maleficentVexedPartygoer } from "./051-maleficent-vexed-partygoer";
import { maleficentVengefulSorceress } from "./054-maleficent-vengeful-sorceress";
import { simbaProtectiveCub } from "../../001/characters/020-simba-protective-cub";
import { dinglehopper } from "../../001/items/032-dinglehopper";
import { rapunzelsTowerSecludedPrison } from "../locations/033-rapunzels-tower-secluded-prison";
import { goofyDaredevil } from "../../001/characters/111-goofy-daredevil";

const PLAYER_ONE = "player_one";

const nonMaleficentCharacter = createMockCharacter({
  id: "maleficent-formidable-queen-non-maleficent",
  name: "Non Maleficent",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

describe("Maleficent - Formidable Queen", () => {
  describe("Card properties", () => {
    it("should have correct stats", () => {
      expect(maleficentFormidableQueen.cost).toBe(8);
      expect(maleficentFormidableQueen.strength).toBe(7);
      expect(maleficentFormidableQueen.willpower).toBe(7);
      expect(maleficentFormidableQueen.lore).toBe(2);
    });

    it("should be a non-inkable amethyst card", () => {
      expect(maleficentFormidableQueen.inkable).toBe(false);
      expect(maleficentFormidableQueen.inkType).toEqual(["amethyst"]);
    });

    it("should have Floodborn Villain Queen Sorcerer classifications", () => {
      expect(maleficentFormidableQueen.classifications).toEqual([
        "Floodborn",
        "Villain",
        "Queen",
        "Sorcerer",
      ]);
    });
  });

  describe("Shift 6", () => {
    it("should be able to shift onto another Maleficent", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [maleficentFormidableQueen],
        play: [maleficentVengefulSorceress],
        inkwell: 6,
      });

      const shiftTarget = testEngine.findCardInstanceId(
        maleficentVengefulSorceress,
        "play",
        PLAYER_ONE,
      );

      expect(
        testEngine.asPlayerOne().playCard(maleficentFormidableQueen, {
          cost: { cost: "shift", shiftTarget },
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(maleficentFormidableQueen)).toBe("play");
    });
  });

  describe("LISTEN WELL, ALL OF YOU - When you play this character, for each of your characters named Maleficent in play, return a chosen opposing character, item, or location with cost 3 or less to their player's hand.", () => {
    it("returns 1 card when only this Maleficent is in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          inkwell: maleficentFormidableQueen.cost,
        },
        {
          play: [simbaProtectiveCub], // cost 2, valid target
        },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThanOrEqual(1);

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maleficentFormidableQueen, {
          targets: [simbaProtectiveCub],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(simbaProtectiveCub)).toBe("hand");
    });

    it("asks once per Maleficent: three of them return three cards", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          play: [maleficentVexedPartygoer, maleficentVengefulSorceress],
          inkwell: maleficentFormidableQueen.cost,
        },
        {
          play: [
            simbaProtectiveCub,
            dinglehopper,
            rapunzelsTowerSecludedPrison,
            nonMaleficentCharacter,
          ],
        },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();
      for (const card of [simbaProtectiveCub, dinglehopper, rapunzelsTowerSecludedPrison]) {
        expect(testEngine.asPlayerTwo().getCardZone(card)).toBe("play");
        expect(
          testEngine
            .asPlayerOne()
            .resolvePendingByCard(maleficentFormidableQueen, { targets: [card] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().getCardZone(card)).toBe("hand");
      }

      expect(testEngine.asPlayerTwo().getCardZone(nonMaleficentCharacter)).toBe("play");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    });

    it("stops when no card is left to return", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          play: [maleficentVexedPartygoer, maleficentVengefulSorceress],
          inkwell: maleficentFormidableQueen.cost,
        },
        { play: [simbaProtectiveCub] },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(maleficentFormidableQueen, { targets: [simbaProtectiveCub] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(simbaProtectiveCub)).toBe("hand");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    });

    it("can target character, item, or location with cost 3 or less", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          inkwell: maleficentFormidableQueen.cost,
        },
        {
          play: [dinglehopper], // item, cost 1
        },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maleficentFormidableQueen, {
          targets: [dinglehopper],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(dinglehopper)).toBe("hand");
    });

    it("can target a location with cost 3 or less", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          inkwell: maleficentFormidableQueen.cost,
        },
        {
          play: [rapunzelsTowerSecludedPrison], // location, cost 2
        },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maleficentFormidableQueen, {
          targets: [rapunzelsTowerSecludedPrison],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(rapunzelsTowerSecludedPrison)).toBe("hand");
    });

    it("does not count non-Maleficent characters towards the return count", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          play: [nonMaleficentCharacter], // non-Maleficent
          inkwell: maleficentFormidableQueen.cost,
        },
        {
          play: [simbaProtectiveCub, dinglehopper],
        },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();

      // Should only get 1 return (for this Maleficent only), not 2
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maleficentFormidableQueen, {
          targets: [simbaProtectiveCub],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(simbaProtectiveCub)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(dinglehopper)).toBe("play");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    });

    it("does nothing when opponent has no valid targets (cost greater than 3)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [maleficentFormidableQueen],
          inkwell: maleficentFormidableQueen.cost,
        },
        {
          play: [goofyDaredevil], // cost 5, not a valid target
        },
      );

      expect(testEngine.asPlayerOne().playCard(maleficentFormidableQueen)).toBeSuccessfulCommand();

      // When there are no valid targets, the bag effect may auto-resolve or not require targets
      // The target should remain in play since the effect cannot target it
      expect(testEngine.asPlayerTwo().getCardZone(goofyDaredevil)).toBe("play");
    });
  });
});
