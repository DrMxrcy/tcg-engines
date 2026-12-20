import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { mickeyMouseTrueFriend } from "../../001/characters/012-mickey-mouse-true-friend";
import { hiddenTrap } from "./170-hidden-trap";
import { theThunderquack } from "./202-the-thunderquack";
import { theFrozenVineMonstrousPlant } from "../locations/068-the-frozen-vine-monstrous-plant";
import { diabloStoneServant } from "../../012/characters/196-diablo-stone-servant";

const thunderquackAttacker = createMockCharacter({
  id: "the-thunderquack-attacker",
  name: "Thunderquack Attacker",
  cost: 2,
  strength: 5,
  willpower: 3,
});

const thunderquackDefender = createMockCharacter({
  id: "the-thunderquack-defender",
  name: "Thunderquack Defender",
  cost: 2,
  strength: 2,
  willpower: 2,
});

const strongThunderquackDefender = createMockCharacter({
  id: "the-thunderquack-strong-defender",
  name: "Thunderquack Strong Defender",
  cost: 4,
  strength: 5,
  willpower: 5,
});

describe("The Thunderquack", () => {
  describe("VIGILANTE JUSTICE - All opposing characters gain the Villain classification", () => {
    it("grants Villain classification to all opposing characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          inkwell: theThunderquack.cost,
          hand: [theThunderquack],
        },
        {
          play: [mickeyMouseTrueFriend, thunderquackDefender],
        },
      );

      expect(testEngine.asPlayerOne().playCard(theThunderquack)).toBeSuccessfulCommand();

      expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Villain")).toBe(
        true,
      );
      expect(testEngine.getCard(thunderquackDefender).classifications?.includes("Villain")).toBe(
        true,
      );
    });

    it("does not grant Villain classification to your own characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          inkwell: theThunderquack.cost,
          hand: [theThunderquack],
          play: [thunderquackAttacker],
        },
        {
          play: [mickeyMouseTrueFriend],
        },
      );

      expect(testEngine.asPlayerOne().playCard(theThunderquack)).toBeSuccessfulCommand();

      expect(testEngine.getCard(thunderquackAttacker).classifications?.includes("Villain")).toBe(
        false,
      );
    });

    it("removes Villain classification when The Thunderquack leaves play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [hiddenTrap],
          hand: [theThunderquack],
          inkwell: theThunderquack.cost,
        },
        {
          play: [mickeyMouseTrueFriend],
        },
      );

      expect(testEngine.asPlayerOne().playCard(theThunderquack)).toBeSuccessfulCommand();
      expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Villain")).toBe(
        true,
      );

      expect(
        testEngine.asPlayerOne().activateAbility(hiddenTrap, {
          choiceIndex: 0,
          targets: [theThunderquack],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(theThunderquack)).toBe("discard");
      expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Villain")).toBe(
        false,
      );
    });

    it("grants Villain classification to characters played after The Thunderquack", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          inkwell: theThunderquack.cost,
          hand: [theThunderquack],
        },
        {
          inkwell: mickeyMouseTrueFriend.cost,
          hand: [mickeyMouseTrueFriend],
        },
      );

      expect(testEngine.asPlayerOne().playCard(theThunderquack)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().playCard(mickeyMouseTrueFriend)).toBeSuccessfulCommand();

      expect(testEngine.getCard(mickeyMouseTrueFriend).classifications?.includes("Villain")).toBe(
        true,
      );
    });

    it("granted Villain counts for the opponent's Villain-matters static abilities (Diablo - Stone Servant)", () => {
      // VILLAINOUS BOND: while Diablo is exerted, its controller's Villain characters can't be challenged.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theThunderquack, { card: thunderquackAttacker, isDrying: false }],
        },
        {
          play: [
            { card: diabloStoneServant, exerted: true },
            { card: thunderquackDefender, exerted: true },
          ],
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(thunderquackAttacker, thunderquackDefender).success,
      ).toBe(false);
    });

    it("without The Thunderquack, the opponent's non-Villain characters can still be challenged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: thunderquackAttacker, isDrying: false }],
        },
        {
          play: [
            { card: diabloStoneServant, exerted: true },
            { card: thunderquackDefender, exerted: true },
          ],
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(thunderquackAttacker, thunderquackDefender),
      ).toBeSuccessfulCommand();
    });

    it("granted Villain turns on the opponent's Villain-count conditions in challenge damage (Diablo - Stone Servant)", () => {
      // CRUEL INTENT: while you have a Villain character in play, Diablo gets +2 {S}.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theThunderquack, { card: strongThunderquackDefender, exerted: true }],
        },
        {
          play: [{ card: diabloStoneServant, isDrying: false }],
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardStrength(diabloStoneServant)).toBe(
        (diabloStoneServant.strength ?? 0) + 2,
      );
      expect(
        testEngine.asPlayerTwo().challenge(diabloStoneServant, strongThunderquackDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(strongThunderquackDefender)).toBe(
        (diabloStoneServant.strength ?? 0) + 2,
      );
    });

    it("the automated planner proposes no challenge against a defender protected by granted Villain", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theThunderquack, { card: thunderquackAttacker, isDrying: false }],
        },
        {
          play: [
            { card: diabloStoneServant, exerted: true },
            { card: thunderquackDefender, exerted: true },
            // A location is not a character, so it stays challengeable and keeps the move available.
            theFrozenVineMonstrousPlant,
          ],
        },
      );

      const defenderId = testEngine.asPlayerTwo().getCard(thunderquackDefender).id;
      const result = testEngine.asPlayerOne().enumerateAutomatedActions();
      const challengeDefenders = result.candidates
        .filter((candidate) => candidate.family === "challenge")
        .map((candidate) => (candidate as { defenderId?: string }).defenderId);
      // The planner filters the defender itself; the challenge move never has to reject it.
      const rejectedChallengeDefenders = result.diagnostics
        .filter(
          (diagnostic) =>
            diagnostic.kind === "validation-reject" && diagnostic.family === "challenge",
        )
        .map(
          (diagnostic) =>
            (diagnostic as { candidate?: { defenderId?: string } }).candidate?.defenderId,
        );

      expect(challengeDefenders).not.toContain(defenderId);
      expect(rejectedChallengeDefenders).not.toContain(defenderId);
    });

    it("without The Thunderquack, the automated planner proposes the challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: thunderquackAttacker, isDrying: false }],
        },
        {
          play: [
            { card: diabloStoneServant, exerted: true },
            { card: thunderquackDefender, exerted: true },
          ],
        },
      );

      const defenderId = testEngine.asPlayerTwo().getCard(thunderquackDefender).id;
      const challengeDefenders = testEngine
        .asPlayerOne()
        .enumerateAutomatedActions()
        .candidates.filter((candidate) => candidate.family === "challenge")
        .map((candidate) => (candidate as { defenderId?: string }).defenderId);

      expect(challengeDefenders).toContain(defenderId);
    });
  });

  describe("LAY OF THE LAND - {E} If a character was banished in a challenge this turn, gain 1 lore", () => {
    it("gains 1 lore if an opposing character was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          deck: 2,
          play: [theThunderquack, thunderquackAttacker],
        },
        {
          deck: 2,
          play: [{ card: thunderquackDefender, exerted: true }],
        },
      );

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
      expect(
        testEngine.asPlayerOne().challenge(thunderquackAttacker, thunderquackDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(thunderquackDefender)).toBe("discard");
      expect(testEngine.asPlayerOne().activateAbility(theThunderquack)).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    // CRD 4.4.3-4.4.4 + 6.7.2.1: the "If" clause is checked as the effect resolves, not to activate.
    it("can be activated but does not gain lore when no character was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theThunderquack],
        },
        {
          play: [mickeyMouseTrueFriend],
        },
      );

      expect(testEngine.asPlayerOne().activateAbility(theThunderquack)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(theThunderquack)).toBe(true);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when only a location was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theThunderquack, thunderquackAttacker],
        },
        {
          play: [{ card: theFrozenVineMonstrousPlant, exerted: true }],
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(thunderquackAttacker, theFrozenVineMonstrousPlant),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(theFrozenVineMonstrousPlant)).toBe("discard");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when The Thunderquack is played after a challenge banish", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          inkwell: theThunderquack.cost,
          hand: [theThunderquack],
          play: [thunderquackAttacker],
        },
        {
          play: [{ card: thunderquackDefender, exerted: true }],
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(thunderquackAttacker, thunderquackDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(thunderquackDefender)).toBe("discard");
      expect(testEngine.asPlayerOne().playCard(theThunderquack)).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("gains 1 lore if your own character was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theThunderquack, thunderquackDefender],
        },
        {
          play: [{ card: strongThunderquackDefender, exerted: true }],
        },
      );

      expect(
        testEngine.asPlayerOne().challenge(thunderquackDefender, strongThunderquackDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(thunderquackDefender)).toBe("discard");
      expect(testEngine.asPlayerOne().activateAbility(theThunderquack)).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });
  });
});
