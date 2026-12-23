import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { herculesSpectralDemigod } from "../../011/characters/117-hercules-spectral-demigod";
import { ladyTremaineBitterlyJealous } from "./115-lady-tremaine-bitterly-jealous";

const damagedTarget = createMockCharacter({
  id: "undo-barrier-damaged-target",
  name: "Damaged Target",
  cost: 3,
  strength: 2,
  willpower: 5,
  lore: 1,
});

const opponentHandCardA = createMockCharacter({
  id: "undo-barrier-opp-hand-a",
  name: "Opponent Hand Card A",
  cost: 2,
  strength: 1,
  willpower: 1,
  lore: 1,
});

const opponentHandCardB = createMockCharacter({
  id: "undo-barrier-opp-hand-b",
  name: "Opponent Hand Card B",
  cost: 2,
  strength: 1,
  willpower: 1,
  lore: 1,
});

describe("undo barrier: random discard from an opponent's hand", () => {
  it("an ability that made the opponent discard at random cannot be undone", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: ladyTremaineBitterlyJealous, exerted: false }],
        deck: 2,
      },
      {
        play: [{ card: damagedTarget, damage: 1 }],
        hand: [opponentHandCardA, opponentHandCardB],
        deck: 2,
      },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(ladyTremaineBitterlyJealous, {
        ability: "THAT'S QUITE ENOUGH",
        targets: [damagedTarget],
      }),
    ).toBeSuccessfulCommand();

    // Precondition: a hidden card of the opponent's hand is now face up in their discard.
    expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(1);

    // The random outcome revealed hidden information to player one: it must be an undo barrier.
    expect(testEngine.asPlayerOne().canUndo()).toBe(false);
  });

  it("undoing it would put the revealed card back into the opponent's hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: ladyTremaineBitterlyJealous, exerted: false }],
        deck: 2,
      },
      {
        play: [{ card: damagedTarget, damage: 1 }],
        hand: [opponentHandCardA, opponentHandCardB],
        deck: 2,
      },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(ladyTremaineBitterlyJealous, {
        ability: "THAT'S QUITE ENOUGH",
        targets: [damagedTarget],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(1);

    testEngine.asPlayerOne().undo();
    expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(1);
  });

  it("a challenge that banishes an opposing character in play stays undoable", () => {
    const weakTarget = createMockCharacter({
      id: "undo-barrier-weak-target",
      name: "Weak Target",
      cost: 1,
      strength: 0,
      willpower: 1,
      lore: 1,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: damagedTarget, isDrying: false }], deck: 2 },
      { play: [{ card: weakTarget, exerted: true }], hand: [opponentHandCardA], deck: 2 },
    );

    expect(testEngine.asPlayerOne().challenge(damagedTarget, weakTarget)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(weakTarget)).toBe("discard");
    expect(testEngine.asPlayerOne().canUndo()).toBe(true);
  });

  // CR 8.4.2: no player can look at a facedown card under another card, not even their own.
  describe("a banish that turns up the facedown card under a character cannot be undone", () => {
    const boosted = {
      play: [{ card: herculesSpectralDemigod, isDrying: false }],
      inkwell: 2,
      deck: [opponentHandCardA, opponentHandCardB],
    };
    const bigCharacter = createMockCharacter({
      id: "undo-barrier-big-character",
      name: "Big Character",
      cost: 5,
      strength: 20,
      willpower: 20,
    });

    it("but putting the card there facedown shows nothing and stays undoable", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(boosted, { deck: 2 });
      const player = testEngine.asPlayerOne();

      expect(
        player.activateAbility(herculesSpectralDemigod, { ability: "Boost" }),
      ).toBeSuccessfulCommand();
      expect(player.canUndo()).toBe(true);
    });

    it("when it is the player's own character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(boosted, {
        play: [{ card: bigCharacter, exerted: true }],
        deck: 2,
      });
      const player = testEngine.asPlayerOne();

      expect(
        player.activateAbility(herculesSpectralDemigod, { ability: "Boost" }),
      ).toBeSuccessfulCommand();
      expect(player.challenge(herculesSpectralDemigod, bigCharacter)).toBeSuccessfulCommand();
      expect(player.getZonesCardCount().discard).toBe(2);
      expect(player.canUndo()).toBe(false);
    });

    it("when it is an opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(boosted, {
        play: [{ card: bigCharacter, isDrying: false }],
        deck: 2,
      });
      const player = testEngine.asPlayerOne();
      const opponent = testEngine.asPlayerTwo();

      expect(
        player.activateAbility(herculesSpectralDemigod, { ability: "Boost" }),
      ).toBeSuccessfulCommand();
      expect(player.quest(herculesSpectralDemigod)).toBeSuccessfulCommand();
      expect(player.passTurn()).toBeSuccessfulCommand();
      expect(opponent.challenge(bigCharacter, herculesSpectralDemigod)).toBeSuccessfulCommand();
      expect(player.getZonesCardCount().discard).toBe(2);
      expect(opponent.canUndo()).toBe(false);
    });
  });
});
