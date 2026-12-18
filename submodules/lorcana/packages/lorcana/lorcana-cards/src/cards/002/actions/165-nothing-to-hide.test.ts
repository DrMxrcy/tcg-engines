import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import {
  mickeyMouseBraveLittleTailor,
  mickeyMouseArtfulRogue,
  mickeyMouseTrueFriend,
} from "../../001";
import { breakFree, hypnoticDeduction } from "../../005";
import { nothingToHide } from "./165-nothing-to-hide";

describe("Nothing to Hide", () => {
  it("reveals each opponent hand and draws a card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [nothingToHide],
        inkwell: nothingToHide.cost,
        deck: [mickeyMouseBraveLittleTailor],
      },
      {
        hand: [mickeyMouseArtfulRogue, mickeyMouseTrueFriend],
      },
    );
    const opponentHandIds = testEngine.getCardInstanceIdsInZone("hand", PLAYER_TWO);

    expect(testEngine.asPlayerOne().playCard(nothingToHide)).toBeSuccessfulCommand();

    expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
    const cardMeta = testEngine.getAuthoritativeState().ctx.zones.private.cardMeta;
    for (const cardId of opponentHandIds) {
      expect(cardMeta[cardId]?.revealed).toBe(true);
    }
  });
});

const revealWindowFillers = [1, 2, 3].map((n) =>
  createMockCharacter({
    id: `nothing-to-hide-reveal-filler-${n}`,
    name: `Reveal Filler ${n}`,
    cost: 1,
  }),
);

const opponentDeckCards = [1, 2, 3, 4, 5].map((n) =>
  createMockCharacter({
    id: `nothing-to-hide-opponent-deck-${n}`,
    name: `Opponent Deck Card ${n}`,
    cost: 1,
  }),
);

function definitionIdsVisible(board: {
  cards: Record<string, { definitionId?: string } | undefined>;
}) {
  return Object.values(board.cards).map((card) => card?.definitionId);
}

function createRevealWindowEngine() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [nothingToHide],
      inkwell: nothingToHide.cost,
      play: revealWindowFillers.map((card) => ({ card, isDrying: false })),
      deck: [mickeyMouseBraveLittleTailor, mickeyMouseArtfulRogue, mickeyMouseTrueFriend],
    },
    {
      hand: [hypnoticDeduction, breakFree],
      inkwell: hypnoticDeduction.cost,
      deck: opponentDeckCards,
    },
  );
}

function questWithFillers(testEngine: LorcanaMultiplayerTestEngine) {
  for (const filler of revealWindowFillers) {
    expect(testEngine.asPlayerOne().quest(filler)).toBeSuccessfulCommand();
  }
}

describe("Nothing to Hide - reveal window", () => {
  it("shows the revealed hand to the opponent and spectators right after the effect", () => {
    const testEngine = createRevealWindowEngine();

    expect(testEngine.asPlayerOne().playCard(nothingToHide)).toBeSuccessfulCommand();

    for (const view of ["playerOne", "spectator"] as const) {
      const visible = definitionIdsVisible(testEngine.getBoard(view));
      expect(visible).toContain(hypnoticDeduction.id);
      expect(visible).toContain(breakFree.id);
    }
  });

  it("hides the revealed hand again once the reveal ends, including on the next turn", () => {
    const testEngine = createRevealWindowEngine();

    expect(testEngine.asPlayerOne().playCard(nothingToHide)).toBeSuccessfulCommand();
    questWithFillers(testEngine);
    testEngine.asPlayerOne().passTurn();

    expect(testEngine.asPlayerTwo().getCardZone(breakFree)).toBe("hand");
    for (const view of ["playerOne", "spectator"] as const) {
      const visible = definitionIdsVisible(testEngine.getBoard(view));
      expect(visible).not.toContain(hypnoticDeduction.id);
      expect(visible).not.toContain(breakFree.id);
    }
  });

  it("does not show a revealed card later put on top of its owner's deck", () => {
    const testEngine = createRevealWindowEngine();

    expect(testEngine.asPlayerOne().playCard(nothingToHide)).toBeSuccessfulCommand();
    questWithFillers(testEngine);
    testEngine.asPlayerOne().passTurn();

    expect(testEngine.asPlayerTwo().playCard(hypnoticDeduction)).toBeSuccessfulCommand();
    const keptInHand = opponentDeckCards.find(
      (card) => testEngine.asPlayerTwo().getCardZone(card) === "hand",
    );
    if (!keptInHand) {
      throw new Error("Expected Hypnotic Deduction to draw a deck card");
    }
    expect(
      testEngine.asPlayerTwo().resolvePendingEffect(hypnoticDeduction, {
        targets: [keptInHand, breakFree],
      }),
    ).toBeSuccessfulCommand();

    // breakFree, revealed by Nothing to Hide last turn, is now the top card of the deck.
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_TWO).at(-1)).toBe(breakFree.id);
    for (const view of ["playerOne", "spectator"] as const) {
      const board = testEngine.getBoard(view);
      expect(board.players[PLAYER_TWO].deckTop).toBeUndefined();
      expect(definitionIdsVisible(board)).not.toContain(breakFree.id);
    }
  });
});
