import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
  PLAYER_ONE,
  PLAYER_TWO,
} from "@tcg/lorcana-engine/testing";
import { thomasOmalleySavvyVagabond } from "./152-thomas-omalley-savvy-vagabond";

const cheapTop = createMockCharacter({ id: "omalley-cheap", name: "Cheap", cost: 1 });
const priceyTop = createMockItem({ id: "omalley-pricey", name: "Pricey", cost: 7 });

describe("Thomas O'Malley - Savvy Vagabond", () => {
  it("Player Two resolves independent quests through ties, one remaining card and empty decks", () => {
    const draw = createMockCharacter({ id: "omalley-draw", name: "Draw", cost: 3 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: [priceyTop, cheapTop] },
      {
        deck: [cheapTop, priceyTop, cheapTop, draw],
        play: Array.from({ length: 4 }, () => ({
          card: thomasOmalleySavvyVagabond,
          isDrying: false,
        })),
      },
    );
    const sources = g.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const opponentCards = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    const ownCards = g.getCardInstanceIdsInZone("deck", PLAYER_TWO);
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().quest(sources[0]!)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([opponentCards[1]!]);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toEqual([ownCards[3]!, ownCards[2]!]);
    expect(g.asPlayerTwo().quest(sources[1]!)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([
      opponentCards[1]!,
      opponentCards[0]!,
    ]);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toEqual([
      ownCards[3]!,
      ownCards[2]!,
      ownCards[1]!,
    ]);
    expect(g.asPlayerTwo().quest(sources[2]!)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toEqual([
      ownCards[3]!,
      ownCards[2]!,
      ownCards[1]!,
      ownCards[0]!,
    ]);
    expect(g.asPlayerTwo().quest(sources[3]!)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_TWO)).toBe(8);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(4);
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toHaveLength(0);
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
    expect(g.asPlayerTwo().getBagEffects()).toHaveLength(0);
  });

  it("Player Two's losing top goes below untouched cards and the next quest compares the new top", () => {
    const draw = createMockCharacter({ id: "omalley-p2-draw", name: "Draw", cost: 2 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: [cheapTop, priceyTop] },
      {
        deck: [priceyTop, cheapTop, draw],
        play: [
          { card: thomasOmalleySavvyVagabond, isDrying: false },
          { card: thomasOmalleySavvyVagabond, isDrying: false },
        ],
      },
    );
    const sources = g.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const ownCards = g.getCardInstanceIdsInZone("deck", PLAYER_TWO);
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().quest(sources[0]!)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toEqual([ownCards[1]!, ownCards[0]!]);
    expect(g.getCardDefinitionIdsInZone("hand", PLAYER_ONE)).toEqual([priceyTop.id]);
    expect(g.asPlayerTwo().quest(sources[1]!)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toEqual([ownCards[2]!, ownCards[0]!]);
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toEqual([ownCards[1]!]);
    expect(g.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([cheapTop.id]);
    expect(g.getLore(PLAYER_TWO)).toBe(4);
  });

  it("reveals the top cards to spectators too", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: [cheapTop, cheapTop],
        play: [{ card: thomasOmalleySavvyVagabond, isDrying: false }],
      },
      { deck: [priceyTop] },
    );
    const [untouchedId, losingId] = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(g.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
    const runtime = g.getServerEngine().getRuntime();
    for (const viewer of [
      { role: "player", playerID: PLAYER_TWO },
      { role: "spectator" },
    ] as const) {
      const { cardIndex } = runtime.getFilteredView(viewer).ctx.zones.private!;
      expect(cardIndex[losingId!]).toBeDefined();
      expect(cardIndex[untouchedId!]).toBeUndefined();
    }
  });

  it("another character's quest does not reveal or move either deck's cards", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: thomasOmalleySavvyVagabond, isDrying: false },
          { card: cheapTop, isDrying: false },
        ],
        deck: [priceyTop],
      },
      { deck: [cheapTop] },
    );
    const first = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    const second = g.getCardInstanceIdsInZone("deck", PLAYER_TWO);
    expect(
      g.asPlayerOne().quest(g.findCardInstanceId(cheapTop, "play", PLAYER_ONE)!),
    ).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual(first);
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toEqual(second);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(0);
  });

  it("still gains quest lore when both decks are empty", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: [], play: [{ card: thomasOmalleySavvyVagabond, isDrying: false }] },
      { deck: [] },
    );
    expect(g.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_ONE)).toBe(2);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(0);
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });
  it("puts both tied highest-cost cards into their owners' hands", () => {
    const tied = createMockItem({ id: "omalley-tied", name: "Tied", cost: 1 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: [cheapTop], play: [{ card: thomasOmalleySavvyVagabond, isDrying: false }] },
      { deck: [tied] },
    );
    expect(g.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(cheapTop)).toBe("hand");
    expect(g.asPlayerTwo().getCardZone(tied)).toBe("hand");
    expect(g.getLore(PLAYER_ONE)).toBe(2);
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toHaveLength(0);
  });

  it("moves the losing top card below the untouched cards", () => {
    const untouched = createMockCharacter({ id: "omalley-untouched", name: "Untouched", cost: 9 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: [untouched, cheapTop],
        play: [{ card: thomasOmalleySavvyVagabond, isDrying: false }],
      },
      { deck: [priceyTop] },
    );
    expect(g.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
    expect(g.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([cheapTop.id, untouched.id]);
    expect(g.asPlayerTwo().getCardZone(priceyTop)).toBe("hand");
    expect(g.asPlayerOne().getCardZone(untouched)).toBe("deck");
  });

  it("gives the only revealed card to its owner when the other deck is empty", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: [], play: [{ card: thomasOmalleySavvyVagabond, isDrying: false }] },
      { deck: [cheapTop] },
    );
    expect(g.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(cheapTop)).toBe("hand");
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
    expect(g.getLore(PLAYER_ONE)).toBe(2);
  });
  it("on quest, routes the highest-cost top card to its player's hand and the rest to the bottom", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [],
        inkwell: 2,
        deck: [cheapTop],
        play: [thomasOmalleySavvyVagabond],
      },
      { deck: [priceyTop] },
    );

    expect(testEngine.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();

    // Player two's 7-cost card is the sole winner; player one's 1-cost card
    // goes to the bottom of their deck.
    expect(testEngine.asPlayerTwo().getCardZone(priceyTop)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(cheapTop)).toBe("deck");
    expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(1);
  });
});

const revealWindowFillers = [1, 2, 3].map((n) =>
  createMockCharacter({
    id: `thomas-omalley-reveal-filler-${n}`,
    name: `Reveal Filler ${n}`,
    cost: 1,
  }),
);

function definitionIdsVisible(board: {
  cards: Record<string, { definitionId?: string } | undefined>;
}) {
  return Object.values(board.cards).map((card) => card?.definitionId);
}

describe("Thomas O'Malley - Savvy Vagabond - reveal window", () => {
  it("hides the opponent's bottomed card once the reveal window ends", () => {
    const opponentTop = createMockCharacter({
      id: "omalley-opponent-top",
      name: "Opp Top",
      cost: 1,
    });
    const opponentNext = createMockCharacter({
      id: "omalley-opponent-next",
      name: "Opp Next",
      cost: 2,
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: [cheapTop, priceyTop],
        play: [
          { card: thomasOmalleySavvyVagabond, isDrying: false },
          ...revealWindowFillers.map((card) => ({ card, isDrying: false })),
        ],
      },
      { deck: [opponentNext, opponentTop] },
    );

    expect(g.asPlayerOne().quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
    expect(g.getCardDefinitionIdsInZone("deck", PLAYER_TWO)).toEqual([
      opponentTop.id,
      opponentNext.id,
    ]);

    // Right after the effect, player one still sees the revealed card at the bottom of player two's deck.
    const boardAfterReveal = g.getBoard("playerOne");
    const revealedBottom = boardAfterReveal.players[PLAYER_TWO].deckBottom as string;
    expect(boardAfterReveal.cards[revealedBottom]?.definitionId).toBe(opponentTop.id);

    for (const filler of revealWindowFillers) {
      expect(g.asPlayerOne().quest(filler)).toBeSuccessfulCommand();
    }

    const boardLater = g.getBoard("playerOne");
    expect(boardLater.players[PLAYER_TWO].deckBottom).toBeUndefined();
    expect(definitionIdsVisible(boardLater)).not.toContain(opponentTop.id);
  });
});

describe("Thomas O'Malley - Savvy Vagabond - CR 6.7.6.1", () => {
  // CR 6.7.6.1 (its example is Lucky Break): the active player performs their part of each
  // effect first, then the other players in turn order.
  for (const active of [PLAYER_ONE, PLAYER_TWO]) {
    it(`${active} active: the active player's revealed card is resolved first`, () => {
      const tiedA = createMockItem({ id: "omalley-order-a", name: "Tied A", cost: 3 });
      const tiedB = createMockItem({ id: "omalley-order-b", name: "Tied B", cost: 3 });
      const questing = { card: thomasOmalleySavvyVagabond, isDrying: false };
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: [tiedA, tiedA], play: active === PLAYER_ONE ? [questing] : [] },
        { deck: [tiedB, tiedB], play: active === PLAYER_TWO ? [questing] : [] },
      );
      if (active === PLAYER_TWO) expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      const player = active === PLAYER_ONE ? g.asPlayerOne() : g.asPlayerTwo();
      const logsBefore = g.asServer().getMoveLogHistory().length;
      expect(player.quest(thomasOmalleySavvyVagabond)).toBeSuccessfulCommand();
      const order = g
        .asServer()
        .getMoveLogHistory()
        .slice(logsBefore)
        .flatMap((log) => log.public)
        .filter((entry) => entry.key === "lorcana.outcome.revealedCardToHand")
        .map((entry) => (entry.values as { targetPlayerId?: string }).targetPlayerId);
      const other = active === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
      expect(order).toEqual([active, other]);
    });
  }
});
