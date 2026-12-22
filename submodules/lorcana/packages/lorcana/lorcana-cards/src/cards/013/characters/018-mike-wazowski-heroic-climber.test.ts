import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { mikeWazowskiHeroicClimber } from "./018-mike-wazowski-heroic-climber";

const playerOneFriend = createMockCharacter({
  id: "mike-heroic-climber-player-one-friend",
  name: "Player One Friend",
  cost: 1,
});

const playerTwoFriend = createMockCharacter({
  id: "mike-heroic-climber-player-two-friend",
  name: "Player Two Friend",
  cost: 1,
});

describe("Mike Wazowski - Heroic Climber", () => {
  it("reveals each player's top character card and lets them put it into hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [mikeWazowskiHeroicClimber],
        inkwell: mikeWazowskiHeroicClimber.cost,
        deck: [playerOneFriend],
      },
      {
        deck: [playerTwoFriend],
      },
    );

    expect(testEngine.asPlayerOne().playCard(mikeWazowskiHeroicClimber)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(mikeWazowskiHeroicClimber, {
        destinations: [{ zone: "hand", cards: [playerOneFriend] }],
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolveNextPending({
        destinations: [{ zone: "hand", cards: [playerTwoFriend] }],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(playerOneFriend)).toBe("hand");
    expect(testEngine.asPlayerTwo().getCardZone(playerTwoFriend)).toBe("hand");
  });

  it("also reveals each player's top character card when he quests", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [mikeWazowskiHeroicClimber],
        deck: [playerOneFriend],
      },
      {
        deck: [playerTwoFriend],
      },
    );

    expect(testEngine.asPlayerOne().quest(mikeWazowskiHeroicClimber)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(mikeWazowskiHeroicClimber, {
        destinations: [{ zone: "hand", cards: [playerOneFriend] }],
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolveNextPending({
        destinations: [{ zone: "hand", cards: [playerTwoFriend] }],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(playerOneFriend)).toBe("hand");
    expect(testEngine.asPlayerTwo().getCardZone(playerTwoFriend)).toBe("hand");
  });
});

describe("Mike Wazowski - Heroic Climber - FIND A FRIEND outcomes", () => {
  it("puts each player's non-character card on the bottom, never into hand", () => {
    const playerOneAction = createMockAction({
      id: "mike-heroic-climber-player-one-action",
      name: "Player One Action",
      cost: 1,
    });
    const playerTwoItem = createMockItem({
      id: "mike-heroic-climber-player-two-item",
      name: "Player Two Item",
      cost: 1,
    });
    // The last entry is the top card.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [mikeWazowskiHeroicClimber], deck: [playerOneFriend, playerOneAction] },
      { deck: [playerTwoFriend, playerTwoItem] },
    );

    expect(testEngine.asPlayerOne().quest(mikeWazowskiHeroicClimber)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(mikeWazowskiHeroicClimber, {
        destinations: [{ zone: "deck-bottom", cards: [playerOneAction] }],
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolveNextPending({
        destinations: [{ zone: "hand", cards: [playerTwoItem] }],
      }),
    ).not.toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolveNextPending({
        destinations: [{ zone: "deck-bottom", cards: [playerTwoItem] }],
      }),
    ).toBeSuccessfulCommand();

    // Index 0 is the bottom of the deck.
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      playerOneAction.id,
      playerOneFriend.id,
    ]);
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_TWO)).toEqual([
      playerTwoItem.id,
      playerTwoFriend.id,
    ]);
    expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
    expect(testEngine.asPlayerTwo().getZonesCardCount().hand).toBe(0);
  });

  it("lets each player decide for their own character card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [mikeWazowskiHeroicClimber],
        inkwell: mikeWazowskiHeroicClimber.cost,
        deck: [playerOneFriend],
      },
      { deck: [playerTwoFriend] },
    );

    expect(testEngine.asPlayerOne().playCard(mikeWazowskiHeroicClimber)).toBeSuccessfulCommand();
    // Player one declines, player two accepts.
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(mikeWazowskiHeroicClimber, {
        destinations: [{ zone: "deck-bottom", cards: [playerOneFriend] }],
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [{ zone: "hand", cards: [playerTwoFriend] }],
      }),
    ).not.toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolveNextPending({
        destinations: [{ zone: "hand", cards: [playerTwoFriend] }],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(playerOneFriend)).toBe("deck");
    expect(testEngine.asPlayerTwo().getCardZone(playerTwoFriend)).toBe("hand");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });
});
