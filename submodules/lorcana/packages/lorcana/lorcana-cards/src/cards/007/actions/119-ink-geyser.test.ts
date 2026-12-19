import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { inkGeyser } from "./119-ink-geyser";

// Cards in the inkwell before the revealed card is inked; with the deterministic
// test seed, Ink Geyser then returns the revealed card at random.
const INKWELL_BEFORE_INKING = 7;

describe("Ink Geyser", () => {
  it("exerts all inkwell cards and returns random cards until each player has 3 left", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [inkGeyser],
        inkwell: 7,
      },
      {
        inkwell: 5,
      },
    );

    expect(testEngine.asPlayerOne().playCard(inkGeyser)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getZonesCardCount().inkwell).toBe(3);
    expect(testEngine.asPlayerTwo().getZonesCardCount().inkwell).toBe(3);
    expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(4);
    expect(testEngine.asPlayerTwo().getZonesCardCount().hand).toBe(2);

    const authoritativeState = testEngine.getAuthoritativeState();
    for (const cardId of testEngine.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)) {
      expect(authoritativeState.ctx.zones.private.cardMeta[cardId]?.state).toBe("exerted");
    }
    for (const cardId of testEngine.getCardInstanceIdsInZone("inkwell", PLAYER_TWO)) {
      expect(authoritativeState.ctx.zones.private.cardMeta[cardId]?.state).toBe("exerted");
    }
  });

  it("does not let the opponent identify a publicly revealed ink card returned to hand at random", () => {
    const inkedCard = createMockCharacter({
      id: "ink-geyser-revealed-ink",
      name: "Revealed Ink",
      cost: 1,
      inkable: true,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [inkGeyser, inkedCard],
      inkwell: INKWELL_BEFORE_INKING,
    });

    // Inking reveals the card to all players while it sits in the inkwell.
    expect(testEngine.asPlayerOne().ink(inkedCard)).toBeSuccessfulCommand();
    const inkedId = testEngine.findCardInstanceId(inkedCard, "inkwell", PLAYER_ONE);
    const inkRevealId = testEngine
      .getAuthoritativeState()
      .ctx.zones.reveals.active.find((window) => window.cardIDs.includes(inkedId))?.revealID;
    expect(inkRevealId).toBeDefined();
    expect(testEngine.getBoard("playerTwo").cards[inkedId]?.definitionId).toBe(inkedCard.id);

    expect(testEngine.asPlayerOne().playCard(inkGeyser)).toBeSuccessfulCommand();
    // The deterministic test seed returns the revealed card at random.
    expect(testEngine.asPlayerOne().getCardZone(inkedCard)).toBe("hand");

    // Still inside the inking reveal window...
    const windows = testEngine.getAuthoritativeState().ctx.zones.reveals.active;
    expect(windows.some((window) => window.revealID === inkRevealId)).toBe(true);

    // ...but the card left the inkwell it was revealed in, so the opponent cannot
    // tell which ink card went to hand.
    const opponentBoard = testEngine.getBoard("playerTwo");
    expect(opponentBoard.cards[inkedId]?.definitionId).toBeUndefined();
    expect(
      Object.values(opponentBoard.cards).some((card) => card?.definitionId === inkedCard.id),
    ).toBe(false);
  });
});
