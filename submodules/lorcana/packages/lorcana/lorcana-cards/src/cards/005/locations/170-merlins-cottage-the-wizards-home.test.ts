import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { merlinsCottageTheWizardsHome } from "./170-merlins-cottage-the-wizards-home";

const bottomCard = createMockCharacter({ id: "merlin-bottom", name: "Merlin Bottom", cost: 1 });
const topCard = createMockCharacter({ id: "merlin-top", name: "Merlin Top", cost: 1 });
const opponentTop = createMockCharacter({
  id: "merlin-opponent-top",
  name: "Opponent Top",
  cost: 1,
});

describe("Merlin's Cottage - The Wizard's Home", () => {
  it("projects the top card of each deck face up while the location is in play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [merlinsCottageTheWizardsHome],
        deck: [bottomCard, topCard],
      },
      {
        deck: [opponentTop],
      },
    );

    const playerOneBoard = testEngine.getBoard("playerOne");
    const playerTwoBoard = testEngine.getBoard("playerTwo");
    const playerOneTopId = playerOneBoard.players[PLAYER_ONE].deckTop as string;
    const playerTwoTopId = playerTwoBoard.players[PLAYER_TWO].deckTop as string;

    expect(playerOneBoard.cards[playerOneTopId]?.definitionId).toBe(topCard.id);
    expect(playerTwoBoard.cards[playerTwoTopId]?.definitionId).toBe(opponentTop.id);
  });

  it("does not project deck tops once the location is absent", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [topCard],
    });

    expect(testEngine.getBoard("playerOne").players[PLAYER_ONE].deckTop).toBeUndefined();
  });

  // CR 1.7.6.2: a move that showed a card can't be taken back.
  describe("undo", () => {
    const quester = createMockCharacter({
      id: "merlin-quester",
      name: "Quester",
      cost: 1,
      lore: 1,
    });

    it("is refused once playing the location has shown the top cards", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [merlinsCottageTheWizardsHome],
          inkwell: merlinsCottageTheWizardsHome.cost,
          deck: [bottomCard, topCard],
        },
        { deck: [opponentTop] },
      );
      const player = testEngine.asPlayerOne();

      expect(player.playCard(merlinsCottageTheWizardsHome)).toBeSuccessfulCommand();
      expect(player.canUndo()).toBe(false);
    });

    it("is refused for a later move that uncovers the next card", () => {
      const inkFromDeck = createMockAction({
        id: "merlin-ink-from-deck",
        name: "Ink From Deck",
        cost: 1,
        text: "Put the top card of your deck into your inkwell facedown and exerted.",
        abilities: [
          {
            id: "merlin-ink-from-deck-1",
            type: "action",
            effect: { type: "put-into-inkwell", source: "top-of-deck", target: "CONTROLLER" },
          },
        ],
      });
      const setUp = (withCottage: boolean) => {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
          play: withCottage ? [merlinsCottageTheWizardsHome] : [],
          hand: [inkFromDeck],
          inkwell: 1,
          deck: [bottomCard, topCard],
        });
        expect(testEngine.asPlayerOne().playCard(inkFromDeck)).toBeSuccessfulCommand();
        return testEngine.asPlayerOne().canUndo();
      };

      expect(setUp(false)).toBe(true);
      expect(setUp(true)).toBe(false);
    });

    it("still works for a move that shows nothing new", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [merlinsCottageTheWizardsHome, quester], deck: [bottomCard, topCard] },
        { deck: [opponentTop] },
      );

      expect(testEngine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().canUndo()).toBe(true);
    });
  });

  it("shows the top card of each deck to every viewer, and no other deck card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [merlinsCottageTheWizardsHome], deck: [bottomCard, topCard] },
      { deck: [bottomCard, opponentTop] },
    );
    const runtime = testEngine.getServerEngine().getRuntime();
    for (const viewer of [
      { role: "player", playerID: PLAYER_ONE },
      { role: "player", playerID: PLAYER_TWO },
      { role: "spectator" },
    ] as const) {
      const cardIndex = runtime.getFilteredView(viewer).ctx.zones.private!.cardIndex;
      for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
        const [bottom, top] = testEngine.getCardInstanceIdsInZone("deck", playerId);
        expect(cardIndex[top!]).toMatchObject({ ownerID: playerId });
        expect(cardIndex[bottom!]).toBeUndefined();
      }
    }
  });
});
