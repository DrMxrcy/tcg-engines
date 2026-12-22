import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "../../../../testing";

// Engine-made choice behind "facedown-under-cards-to-hand"; the card tests of the
// Scrooge McDuck Coconut cover its rules.
describe("take-facedown-under-cards", () => {
  const coconut = createMockCharacter({
    id: "take-under-coconut",
    name: "Coconut",
    cost: 0,
    abilities: [
      { id: "take-under-static", type: "static", effect: { type: "facedown-under-cards-to-hand" } },
    ],
  });
  const host = createMockCharacter({ id: "take-under-host", name: "Host", cost: 1 });
  const card = createMockCharacter({ id: "take-under-card", name: "Card", cost: 1 });
  const banishAll = createMockAction({
    id: "take-under-banish",
    name: "Banish All",
    cost: 0,
    abilities: [{ type: "action", effect: { type: "banish", target: "ALL_CHARACTERS" } }],
  });

  it("the picked card goes to its owner's hand, and nothing is left waiting", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        coconut,
        deck: 5,
        hand: [banishAll],
        play: [{ card: host, cardsUnder: [{ card, publicFaceState: "faceDown" }] }],
      },
      { deck: 5 },
    );
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [underId] = game.getCardsUnder(hostId!);
    expect(game.asPlayerOne().playCard(banishAll)).toBeSuccessfulCommand();
    expect(game.getAuthoritativeState().G.pendingEffects).toHaveLength(1);
    expect(game.asPlayerOne().resolveNextPending({ targets: [underId!] })).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([underId!]);
    expect(game.getAuthoritativeState().G.pendingEffects).toHaveLength(0);
    expect(game.getAuthoritativeState().G.facedownUnderCardChoices).toBeUndefined();
  });
});
