import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { type CardInstanceId, createPlayerId } from "#core";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "../../../testing";
import "../../../testing/register-matchers";
import { alterHand } from "./alter-hand";
import { createSetupValidationContext, type ValidationContextFor } from "./setup-move-test-context";

const PLAYER_ONE = createPlayerId(CANONICAL_PLAYER_ONE);
const PLAYER_TWO = createPlayerId(CANONICAL_PLAYER_TWO);

type AlterHandValidateContext = ValidationContextFor<typeof alterHand>;

describe("alterHand", () => {
  let engine: LorcanaMultiplayerTestEngine;

  const createValidationContext = (args: AlterHandValidateContext["args"]) => {
    return createSetupValidationContext<AlterHandValidateContext>({
      state: engine.getAuthoritativeState(),
      args,
      playerIds: [PLAYER_ONE, PLAYER_TWO],
      playerId: PLAYER_ONE,
    });
  };

  beforeEach(() => {
    engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: 0, deck: 60 },
      { hand: 0, deck: 60 },
      { skipPreGame: false },
    );

    // We don't have direct board setup in the mulligan phase, so seed the flow
    // from the authoritative startup path.
    const chooseResult = engine.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE);
    expect(chooseResult.success).toBe(true);
  });

  afterEach(() => {
    engine?.dispose();
  });

  // Plan 293: keeping the whole hand draws and shuffles nothing, but is final too.
  it("keeping the whole hand can't be undone, before or after turn 1 starts", () => {
    expect(engine.asPlayerOne().mulligan([]).success).toBe(true);
    for (const player of [PLAYER_ONE, PLAYER_TWO]) {
      expect(engine.asServer().canUndo(player)).toBe(false);
    }
    expect(engine.asPlayerTwo().mulligan([]).success).toBe(true);
    expect(engine.asServer().getState().ctx.status.turn).toBe(1);
    for (const player of [PLAYER_ONE, PLAYER_TWO]) {
      expect(engine.asServer().canUndo(player)).toBe(false);
    }
  });

  it("validates false for players outside runtime playerIds", () => {
    const validationContext = createValidationContext({
      playerId: createPlayerId("not-a-player"),
      cardsToMulligan: [],
    });

    const result = alterHand.validate?.(validationContext);

    expect(result).toEqual({
      valid: false,
      error: "Invalid player",
      errorCode: "INVALID_PLAYER",
    });
  });

  it("validates false when any mulligan card is not in the player's hand", () => {
    const validationContext = createValidationContext({
      playerId: PLAYER_ONE,
      cardsToMulligan: ["not-a-card" as CardInstanceId],
    });

    const result = alterHand.validate?.(validationContext);

    expect(result).toEqual({
      valid: false,
      error: "Card not-a-card not in hand",
      errorCode: "CARD_NOT_IN_HAND",
    });
  });

  it("validates true when all selected cards are in hand", () => {
    const handCards = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);

    const validationContext = createValidationContext({
      playerId: PLAYER_ONE,
      cardsToMulligan: handCards,
    });

    const result = alterHand.validate?.(validationContext);

    expect(result).toEqual({ valid: true });
  });

  it("validates true for a valid player when cards to mulligan are empty", () => {
    const validationContext = createValidationContext({
      playerId: PLAYER_ONE,
      cardsToMulligan: [],
    });

    const result = alterHand.validate?.(validationContext);

    expect(result).toEqual({ valid: true });
  });

  it("moves selected cards to the deck and redraws the same number", () => {
    const handCards = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const cardsToMulligan = [...handCards] as CardInstanceId[];

    const result = engine.asLorcanaPlayerOne().mulligan(cardsToMulligan);
    expect(result.success).toBe(true);

    expect(engine.asLorcanaPlayerOne()).toHavePendingMulligan([PLAYER_TWO]);
    expect(engine.asLorcanaPlayerOne()).toHavePriorityPlayer(PLAYER_TWO);
    expect(engine.asLorcanaPlayerOne()).toHaveCardCountInZone({
      zone: "hand",
      player: PLAYER_ONE,
      count: 7,
    });
    expect(engine.asLorcanaPlayerOne()).toHaveCardCountInZone({
      zone: "deck",
      player: PLAYER_ONE,
      count: 53,
    });
  });

  it("emits a mixed-visibility mulligan log entry with public count and private detail", () => {
    const handCards = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const cardsToMulligan = handCards.slice(0, 2);

    const result = engine.asLorcanaPlayerOne().mulligan(cardsToMulligan);
    expect(result.success).toBe(true);

    const moveLogHistory = engine.getServerEngine().getRuntime().getMoveLogHistory();
    const mulliganEntry = [...moveLogHistory].reverse().find((log) => log.moveType === "alterHand");

    expect(mulliganEntry).toBeDefined();
    expect(mulliganEntry).toMatchObject({
      moveType: "alterHand",
      playerId: PLAYER_ONE,
      public: [
        {
          key: "lorcana.setup.mulligan.count",
          values: {
            playerId: PLAYER_ONE,
            count: 2,
          },
        },
      ],
      privateByPlayerId: {
        [PLAYER_ONE]: [
          {
            key: "lorcana.private.setup.mulligan.detail",
            values: {
              playerId: PLAYER_ONE,
              mulliganed: cardsToMulligan,
            },
          },
        ],
      },
    });
    expect(mulliganEntry?.privateByPlayerId?.[PLAYER_TWO]).toBeUndefined();
  });

  it("draws mulligan replacements from the top of deck", () => {
    const handCards = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);

    const result = engine.asLorcanaPlayerOne().mulligan(handCards);
    expect(result.success).toBe(true);

    const newHand = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const overlap = newHand.filter((cardId) => handCards.includes(cardId));

    expect(overlap).toEqual([]);
  });

  it("validates false when cardsToMulligan repeats a card id", () => {
    const [cardId] = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);

    const validationContext = createValidationContext({
      playerId: PLAYER_ONE,
      cardsToMulligan: [cardId!, cardId!],
    });

    const result = alterHand.validate?.(validationContext);

    expect(result).toEqual({
      valid: false,
      error: `Card ${cardId} selected more than once`,
      errorCode: "DUPLICATE_CARD",
    });
  });

  it("refuses a mulligan with a repeated card id and keeps the hand at 7", () => {
    const [cardId] = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);

    const result = engine.asLorcanaPlayerOne().mulligan([cardId!, cardId!]);

    expect(result.success).toBe(false);
    expect(engine.asLorcanaPlayerOne()).toHaveCardCountInZone({
      zone: "hand",
      player: PLAYER_ONE,
      count: 7,
    });
    expect(engine.asLorcanaPlayerOne()).toHavePendingMulligan([PLAYER_ONE, PLAYER_TWO]);
  });

  it("validates false when the sender alters another player's hand", () => {
    const validationContext = createValidationContext({
      playerId: PLAYER_TWO,
      cardsToMulligan: [],
    });

    const result = alterHand.validate?.(validationContext);

    expect(result).toEqual({
      valid: false,
      error: "A player can only alter their own hand",
      errorCode: "NOT_OWN_HAND",
    });
  });

  it("does not let one player alter the other player's hand", () => {
    const playerTwoHand = engine.getCardInstanceIdsInZone("hand", PLAYER_TWO);
    const playerTwoDeck = engine.getCardInstanceIdsInZone("deck", PLAYER_TWO);

    const result = engine.executeMoveForView("playerOne", "alterHand", {
      args: { playerId: PLAYER_TWO, cardsToMulligan: playerTwoHand.slice(0, 3) },
    });

    expect(result.success).toBe(false);
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toEqual(playerTwoHand);
    expect(engine.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toEqual(playerTwoDeck);
    expect(engine.asLorcanaPlayerOne()).toHavePendingMulligan([PLAYER_ONE, PLAYER_TWO]);
  });

  it("shuffles the deck after altering 1 or more cards (CR 2.2.2.3)", () => {
    const handBefore = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const deckBefore = engine.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    const cardsToMulligan = handBefore.slice(0, 4);

    const result = engine.asLorcanaPlayerOne().mulligan(cardsToMulligan);
    expect(result.success).toBe(true);

    const handAfter = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const deckAfter = engine.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(handAfter).toHaveLength(7);
    expect(deckAfter).toHaveLength(53);

    // Without a shuffle the untouched deck cards keep their order and the
    // altered cards sit together at the bottom in the order they were chosen.
    const drawn = handAfter.filter((cardId) => !handBefore.includes(cardId));
    const untouchedBefore = deckBefore.filter((cardId) => !drawn.includes(cardId));
    const untouchedAfter = deckAfter.filter((cardId) => !cardsToMulligan.includes(cardId));
    expect(untouchedAfter).not.toEqual(untouchedBefore);
    expect([...deckAfter].sort()).toEqual([...untouchedBefore, ...cardsToMulligan].sort());
  });

  it("shuffles with the seeded RNG so identical games replay to the same deck order", () => {
    const replay = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: 0, deck: 60 },
      { hand: 0, deck: 60 },
      { skipPreGame: false },
    );
    try {
      expect(replay.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE).success).toBe(true);
      const handCards = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE);
      expect(replay.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual(handCards);

      expect(engine.asLorcanaPlayerOne().mulligan(handCards.slice(0, 3)).success).toBe(true);
      expect(replay.asLorcanaPlayerOne().mulligan(handCards.slice(0, 3)).success).toBe(true);

      expect(replay.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual(
        engine.getCardInstanceIdsInZone("deck", PLAYER_ONE),
      );
    } finally {
      replay.dispose();
    }
  });

  it("does not shuffle the deck when the player keeps their hand", () => {
    const deckBefore = engine.getCardInstanceIdsInZone("deck", PLAYER_ONE);

    const result = engine.asLorcanaPlayerOne().mulligan([] as CardInstanceId[]);
    expect(result.success).toBe(true);

    expect(engine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual(deckBefore);
  });

  it("advances priority to the next player after a mulligan", () => {
    const firstMulligan = engine.asLorcanaPlayerOne().mulligan([] as CardInstanceId[]);
    expect(firstMulligan.success).toBe(true);

    expect(engine.asLorcanaPlayerOne()).toHavePendingMulligan([PLAYER_TWO]);
    expect(engine.asLorcanaPlayerOne()).toHavePriorityPlayer(PLAYER_TWO);

    const secondMulligan = engine.asLorcanaPlayerTwo().mulligan([] as CardInstanceId[]);
    expect(secondMulligan.success).toBe(true);

    expect(engine.asLorcanaPlayerOne()).toHavePendingMulligan([]);
    expect(engine.asLorcanaPlayerOne()).toHavePriorityPlayer(PLAYER_ONE);
  });
});
