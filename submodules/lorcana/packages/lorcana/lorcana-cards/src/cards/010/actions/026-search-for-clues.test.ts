import { describe, expect, it } from "bun:test";
import { PLAYER_ONE, PLAYER_TWO, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { basilTenaciousMouse } from "../characters";
import { mickeyMouseTrueFriend, moanaOfMotunui, simbaProtectiveCub } from "../../001/characters";
import { searchForClues } from "./026-search-for-clues";

describe("Search for Clues", () => {
  it("makes the only player with the largest hand discard 2 and gains lore if you control a Detective", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [searchForClues],
        inkwell: searchForClues.cost,
        play: [basilTenaciousMouse],
      },
      {
        hand: [mickeyMouseTrueFriend, simbaProtectiveCub, moanaOfMotunui],
      },
    );

    const playerOne = testEngine.asPlayerOne();
    const playerTwo = testEngine.asPlayerTwo();

    expect(playerOne.playCard(searchForClues)).toBeSuccessfulCommand();
    expect(
      playerTwo.respondWith(mickeyMouseTrueFriend, simbaProtectiveCub),
    ).toBeSuccessfulCommand();

    expect(playerOne.getLore(PLAYER_ONE)).toBe(1);
    expect(playerTwo).toHaveZoneCounts({ hand: 1, discard: 2 });
  });

  it("makes both players discard when the largest hand count is tied above zero", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [searchForClues, basilTenaciousMouse, simbaProtectiveCub],
        inkwell: searchForClues.cost,
      },
      {
        hand: [mickeyMouseTrueFriend, moanaOfMotunui],
      },
    );

    const playerOne = testEngine.asPlayerOne();
    const playerTwo = testEngine.asPlayerTwo();

    expect(playerOne.playCard(searchForClues)).toBeSuccessfulCommand();
    expect(playerOne.respondWith(basilTenaciousMouse, simbaProtectiveCub)).toBeSuccessfulCommand();
    expect(playerTwo.respondWith(mickeyMouseTrueFriend, moanaOfMotunui)).toBeSuccessfulCommand();

    expect(playerOne).toHaveZoneCounts({ hand: 0, discard: 3 });
    expect(playerTwo).toHaveZoneCounts({ hand: 0, discard: 2 });
    expect(playerOne.getLore(PLAYER_ONE)).toBe(0);
  });

  it("does not create discard choices when no player has cards in hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [searchForClues],
        inkwell: searchForClues.cost,
      },
      {
        hand: 0,
      },
    );

    const playerOne = testEngine.asPlayerOne();

    expect(playerOne.playCard(searchForClues)).toBeSuccessfulCommand();
    expect(playerOne.getPendingEffects()).toHaveLength(0);
    expect(playerOne.getLore(PLAYER_ONE)).toBe(0);
  });

  it("starts the second player's discard choice without the first player's cards", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [searchForClues, basilTenaciousMouse, simbaProtectiveCub],
        inkwell: searchForClues.cost,
      },
      {
        hand: [mickeyMouseTrueFriend, moanaOfMotunui],
      },
    );

    const playerOne = testEngine.asPlayerOne();
    const playerTwo = testEngine.asPlayerTwo();

    expect(playerOne.playCard(searchForClues)).toBeSuccessfulCommand();
    expect(playerOne.respondWith(basilTenaciousMouse, simbaProtectiveCub)).toBeSuccessfulCommand();

    const pending = testEngine.asServer().getState().G.pendingEffects[0];
    expect(pending).toBeDefined();
    expect(pending?.chooserId).toBe(PLAYER_TWO);
    expect(pending?.resolutionInput?.targets ?? []).toEqual([]);
    expect(pending?.selectionContext?.currentSelection.targets ?? []).toEqual([]);
    expect(
      testEngine.asPlayerTwo().getPendingEffects()[0]?.selectionContext?.currentSelection.targets ??
        [],
    ).toEqual([]);

    expect(playerTwo.respondWith(mickeyMouseTrueFriend, moanaOfMotunui)).toBeSuccessfulCommand();
    expect(testEngine.getCard(mickeyMouseTrueFriend)).toBeInZone("discard");
    expect(testEngine.getCard(moanaOfMotunui)).toBeInZone("discard");
    expect(playerOne).toHaveZoneCounts({ hand: 0, discard: 3 });
    expect(playerTwo).toHaveZoneCounts({ hand: 0, discard: 2 });
  });

  // CR 6.7.5: the active player performs their part first, then the others in turn order.
  it("asks the active player to discard first when player two plays it", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [moanaOfMotunui, basilTenaciousMouse],
        deck: 5,
      },
      {
        hand: [searchForClues, mickeyMouseTrueFriend],
        inkwell: searchForClues.cost,
        deck: [simbaProtectiveCub],
      },
    );

    const playerOne = testEngine.asPlayerOne();
    const playerTwo = testEngine.asPlayerTwo();

    expect(playerOne.passTurn()).toBeSuccessfulCommand();
    expect(playerTwo.playCard(searchForClues)).toBeSuccessfulCommand();

    expect(testEngine.asServer().getState().G.pendingEffects[0]?.chooserId).toBe(PLAYER_TWO);
    expect(
      playerTwo.respondWith(mickeyMouseTrueFriend, simbaProtectiveCub),
    ).toBeSuccessfulCommand();

    expect(testEngine.asServer().getState().G.pendingEffects[0]?.chooserId).toBe(PLAYER_ONE);
    expect(playerOne.respondWith(moanaOfMotunui, basilTenaciousMouse)).toBeSuccessfulCommand();

    expect(playerTwo).toHaveZoneCounts({ hand: 0, discard: 3 });
    expect(playerOne).toHaveZoneCounts({ hand: 0, discard: 2 });
  });
});
