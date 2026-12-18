import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { diabloMaleficentsSpy } from "./071-diablo-maleficents-spy";

const opponentCard1 = createMockCharacter({
  id: "diablo-ms-opp-card-1",
  name: "Opponent Card 1",
  cost: 2,
  strength: 2,
  willpower: 2,
});

const opponentCard2 = createMockCharacter({
  id: "diablo-ms-opp-card-2",
  name: "Opponent Card 2",
  cost: 3,
  strength: 3,
  willpower: 3,
});

describe("Diablo - Maleficent's Spy", () => {
  it("lets only the controller look at each opponent's hand when played", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [diabloMaleficentsSpy],
        inkwell: diabloMaleficentsSpy.cost,
      },
      {
        hand: [opponentCard1, opponentCard2],
      },
    );

    const opponentCard1Id = testEngine.findCardInstanceId(opponentCard1, "hand", PLAYER_TWO);
    const opponentCard2Id = testEngine.findCardInstanceId(opponentCard2, "hand", PLAYER_TWO);

    expect(testEngine.asPlayerOne().playCard(diabloMaleficentsSpy)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(diabloMaleficentsSpy)).toBe("play");

    // "Look at" is private to the controller; it is not a reveal to all players.
    const windows = testEngine.getAuthoritativeState().ctx.zones.reveals.active;
    expect(windows).toHaveLength(1);
    expect(windows[0]?.visibleTo).toEqual(["player_one"]);
    expect(windows[0]?.cardIDs).toEqual(expect.arrayContaining([opponentCard1Id, opponentCard2Id]));
    const cardMeta = testEngine.getAuthoritativeState().ctx.zones.private.cardMeta;
    for (const cardId of [opponentCard1Id, opponentCard2Id]) {
      expect(cardMeta[cardId]?.revealed).not.toBe(true);
      expect(testEngine.getBoard("spectator").cards[cardId]).toBeUndefined();
    }
  });
});
