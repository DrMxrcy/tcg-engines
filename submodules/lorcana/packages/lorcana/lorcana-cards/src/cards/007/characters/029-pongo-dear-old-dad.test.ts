import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { dragonFire, reflection } from "@tcg/lorcana-cards/cards/001";
import { frecklesGoodBoy, luckyRuntOfTheLitter, perditaPlayfulMother } from "./index";
import { pongoDearOldDad } from "./029-pongo-dear-old-dad";

const freeCharacter = createMockCharacter({ id: "pongo-free", name: "Free", cost: 0 });
const nonPuppyCharacter = createMockCharacter({
  id: "pongo-non-puppy",
  name: "Non-Puppy Character",
  cost: 2,
  strength: 2,
  willpower: 3,
  classifications: ["Storyborn", "Hero"],
});

// Gives a "next character you play this turn" reduction at the start of your turn, so it is
// pending when Pongo's start-of-turn free play from the inkwell resolves.
const startOfTurnDiscounter = createMockCharacter({
  id: "pongo-start-of-turn-discounter",
  name: "Start Of Turn Discounter",
  cost: 2,
  abilities: [
    {
      id: "pongo-start-of-turn-discounter-1",
      name: "EARLY DISCOUNT",
      text: "EARLY DISCOUNT At the start of your turn, you pay 2 {I} less for the next character you play this turn.",
      type: "triggered",
      trigger: { event: "start-turn", on: "YOU", timing: "at" },
      effect: {
        type: "cost-reduction",
        amount: 2,
        cardType: "character",
        duration: "next-play-this-turn",
      },
    },
  ],
});

const nextCharacter = createMockCharacter({
  id: "pongo-next-character",
  name: "Pongo Next Character",
  cost: 3,
});

describe("Pongo - Dear Old Dad", () => {
  // CR 4.3.6: a "next character you play" reduction is used up by a character played for
  // free, wherever it is played from (here: the inkwell).
  it("uses up a pending next-character discount on the Puppy it plays from the inkwell", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [nextCharacter],
        play: [pongoDearOldDad, startOfTurnDiscounter],
        inkwell: [frecklesGoodBoy, luckyRuntOfTheLitter, reflection],
        deck: 5,
      },
      {
        deck: 5,
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    const discounterId = testEngine.findCardInstanceId(startOfTurnDiscounter, "play");
    const discountEffect = testEngine
      .asPlayerOne()
      .getBagEffects()
      .find((effect) => effect.sourceId === discounterId);
    expect(testEngine.asPlayerOne().resolveBag(discountEffect!.id)).toBeSuccessfulCommand();

    const [pongoEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(testEngine.asPlayerOne().resolveBag(pongoEffect!.id)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, {
        resolveOptional: true,
        targets: [luckyRuntOfTheLitter],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(luckyRuntOfTheLitter)).toBe("play");

    // 2 ink left once Lucky leaves the inkwell: an unused discount would make it playable.
    expect(testEngine.asPlayerOne().canPlayCard(nextCharacter)).toBe(false);
  });

  describe("FOUND YOU, YOU LITTLE RASCAL - At the start of your turn, look at the cards in your inkwell. You may play a Puppy character from there for free.", () => {
    it("plays a Puppy character from inkwell for free when the optional is accepted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [frecklesGoodBoy, luckyRuntOfTheLitter, reflection],
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(testEngine.asPlayerOne().resolveBag(bagEffect!.id)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, {
          resolveOptional: true,
          targets: [luckyRuntOfTheLitter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(luckyRuntOfTheLitter)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(frecklesGoodBoy)).toBe("inkwell");
    });

    it("leaves inkwell untouched when the optional is declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [frecklesGoodBoy, luckyRuntOfTheLitter],
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(testEngine.asPlayerOne().resolveBag(bagEffect!.id)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(frecklesGoodBoy)).toBe("inkwell");
      expect(testEngine.asPlayerOne().getCardZone(luckyRuntOfTheLitter)).toBe("inkwell");
    });

    it("only Puppy characters can be selected (non-Puppy characters and actions are ineligible)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [frecklesGoodBoy, perditaPlayfulMother, dragonFire],
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(testEngine.asPlayerOne().resolveBag(bagEffect!.id)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, {
          resolveOptional: true,
          targets: [frecklesGoodBoy],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(frecklesGoodBoy)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(perditaPlayfulMother)).toBe("inkwell");
      expect(testEngine.asPlayerOne().getCardZone(dragonFire)).toBe("inkwell");
    });

    it("when no Puppy characters are in the inkwell the optional is still created and can be declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [perditaPlayfulMother, reflection, dragonFire],
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(testEngine.asPlayerOne().resolveBag(bagEffect!.id)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(perditaPlayfulMother)).toBe("inkwell");
    });

    it("plays the chosen Puppy for free even when controller has 0 ink available", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [luckyRuntOfTheLitter],
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(testEngine.asPlayerOne().resolveBag(bagEffect!.id)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, {
          resolveOptional: true,
          targets: [luckyRuntOfTheLitter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(luckyRuntOfTheLitter)).toBe("play");
    });

    it("stops showing the inkwell once the look is over", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [frecklesGoodBoy],
          hand: Array(4).fill(freeCharacter),
          deck: 5,
        },
        { deck: 5 },
      );
      const [inkId] = testEngine.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
      const seesInk = () =>
        inkId! in
        testEngine
          .getServerEngine()
          .getRuntime()
          .getFilteredView({ role: "player", playerID: PLAYER_ONE }).ctx.zones.private!.cardIndex;

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(seesInk()).toBe(false);
      const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
      expect(testEngine.asPlayerOne().resolveBag(bagEffect!.id)).toBeSuccessfulCommand();
      expect(seesInk()).toBe(true);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(pongoDearOldDad, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      for (const cardId of testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).slice(0, 4)) {
        expect(testEngine.asPlayerOne().playCard(cardId)).toBeSuccessfulCommand();
      }
      expect(seesInk()).toBe(false);
    });

    it("does not trigger at the start of the opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [pongoDearOldDad],
          inkwell: [frecklesGoodBoy, luckyRuntOfTheLitter],
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    });
  });
});
