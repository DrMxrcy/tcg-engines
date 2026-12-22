import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockAction,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { mickeyMouseTrueFriend } from "../../001";
import { andThenAlongCameZeus } from "../actions";
import { ursulaDeceiver } from "./090-ursula-deceiver";

describe("Ursula - Deceiver", () => {
  describe("YOU'LL NEVER EVEN MISS IT - When you play this character, chosen opponent reveals their hand and discards a song card of your choice.", () => {
    it("reveals the opponent's hand and discards a song card chosen by the controller", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [ursulaDeceiver],
          inkwell: ursulaDeceiver.cost,
        },
        {
          hand: [andThenAlongCameZeus, mickeyMouseTrueFriend],
        },
      );

      const opponentHandIds = testEngine.getCardInstanceIdsInZone("hand", PLAYER_TWO);
      const songCardId = testEngine.findCardInstanceId(andThenAlongCameZeus, "hand", "p2");

      // Play Ursula — triggers the ability which reveals hand and suspends on discard choice
      expect(testEngine.asPlayerOne().playCard(ursulaDeceiver)).toBeSuccessfulCommand();

      // Controller chooses the song card to discard
      expect(testEngine.asPlayerOne().respondWith(songCardId)).toBeSuccessfulCommand();

      // Opponent's hand cards should have been revealed
      const cardMeta = testEngine.getAuthoritativeState().ctx.zones.private.cardMeta;
      for (const cardId of opponentHandIds) {
        expect(cardMeta[cardId]?.revealed).toBe(true);
      }

      // Song card should be discarded
      expect(testEngine.asPlayerTwo().getCardZone(andThenAlongCameZeus)).toBe("discard");

      // Non-song card remains in hand
      expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("hand");
    });

    it("does not discard non-song cards when filtering", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [ursulaDeceiver],
          inkwell: ursulaDeceiver.cost,
        },
        {
          hand: [mickeyMouseTrueFriend],
        },
      );

      const opponentHandIds = testEngine.getCardInstanceIdsInZone("hand", PLAYER_TWO);

      expect(testEngine.asPlayerOne().playCard(ursulaDeceiver)).toBeSuccessfulCommand();

      // Opponent's hand should have been revealed even when there are no songs
      const cardMeta = testEngine.getAuthoritativeState().ctx.zones.private.cardMeta;
      for (const cardId of opponentHandIds) {
        expect(cardMeta[cardId]?.revealed).toBe(true);
      }

      // Non-song cards stay in hand (no valid targets for discard, effect auto-resolves)
      expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("hand");
    });
  });
});

describe("Ursula - Deceiver - who chooses what", () => {
  const plainAction = createMockAction({
    id: "ursula-deceiver-plain-action",
    name: "Plain Action",
    cost: 1,
  });
  const secondSong = createMockSong({
    id: "ursula-deceiver-second-song",
    name: "Second Song",
    cost: 1,
    text: "Test song.",
  });

  it("only the controller chooses, and only a song", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [ursulaDeceiver], inkwell: ursulaDeceiver.cost },
      { hand: [andThenAlongCameZeus, secondSong, plainAction, mickeyMouseTrueFriend] },
    );
    const songId = testEngine.findCardInstanceId(secondSong, "hand", PLAYER_TWO);
    const actionId = testEngine.findCardInstanceId(plainAction, "hand", PLAYER_TWO);
    const characterId = testEngine.findCardInstanceId(mickeyMouseTrueFriend, "hand", PLAYER_TWO);

    expect(testEngine.asPlayerOne().playCard(ursulaDeceiver)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().respondWith(songId)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().respondWith(actionId)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().respondWith(characterId)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getZonesCardCount().hand).toBe(4);

    expect(testEngine.asPlayerOne().respondWith(songId)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(songId)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(andThenAlongCameZeus)).toBe("hand");
    expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ hand: 3, discard: 1 });
  });

  it("does not take an action that is not a song", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [ursulaDeceiver], inkwell: ursulaDeceiver.cost },
      { hand: [plainAction] },
    );

    expect(testEngine.asPlayerOne().playCard(ursulaDeceiver)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerTwo().getCardZone(plainAction)).toBe("hand");
  });
});
