import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { liloGalacticHero, mickeyMouseDetective, stitchNewDog } from "../../001/characters";
import { friarTuckPriestOfNottingham } from "./073-friar-tuck-priest-of-nottingham";

describe("Friar Tuck - Priest of Nottingham", () => {
  it("makes both players discard when the largest hand size is tied", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [friarTuckPriestOfNottingham, liloGalacticHero],
        inkwell: friarTuckPriestOfNottingham.cost,
      },
      {
        hand: [stitchNewDog],
      },
    );

    expect(testEngine.asPlayerOne().playCard(friarTuckPriestOfNottingham)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagEffects()).toHaveLength(1);
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(friarTuckPriestOfNottingham),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().respondWith(liloGalacticHero)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().respondWith(stitchNewDog)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, discard: 1, play: 1 });
    expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ hand: 0, discard: 1 });
  });

  it("lets the bot choose its own discard after the other player's choice when hand sizes are tied", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [friarTuckPriestOfNottingham, liloGalacticHero],
        inkwell: friarTuckPriestOfNottingham.cost,
      },
      {
        hand: [stitchNewDog],
      },
    );

    expect(testEngine.asPlayerOne().playCard(friarTuckPriestOfNottingham)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(friarTuckPriestOfNottingham),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().respondWith(liloGalacticHero)).toBeSuccessfulCommand();
    const stitchId = testEngine.findCardInstanceId(stitchNewDog, "hand", "player_two");

    // Player two's prompt still carries player one's discarded card as its targets.
    const result = testEngine.asServer().takeAutomatedActionForCurrentActor();

    expect(result.selectedCandidate).toMatchObject({
      family: "resolveEffect",
      targets: [stitchId],
    });
    expect(result.finalResult.success).toBe(true);
    expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ hand: 0, discard: 1 });
  });

  it("makes only the opponent discard when they alone have the largest hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [friarTuckPriestOfNottingham, liloGalacticHero],
        inkwell: friarTuckPriestOfNottingham.cost,
      },
      {
        hand: [stitchNewDog, mickeyMouseDetective],
      },
    );

    expect(testEngine.asPlayerOne().playCard(friarTuckPriestOfNottingham)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagEffects()).toHaveLength(1);
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(friarTuckPriestOfNottingham),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().respondWith(stitchNewDog)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, discard: 0, play: 1 });
    expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ hand: 1, discard: 1 });
  });

  it("starts the second player's discard choice without the first player's cards", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [friarTuckPriestOfNottingham, liloGalacticHero],
        inkwell: friarTuckPriestOfNottingham.cost,
      },
      {
        hand: [stitchNewDog],
      },
    );

    expect(testEngine.asPlayerOne().playCard(friarTuckPriestOfNottingham)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(friarTuckPriestOfNottingham),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().respondWith(liloGalacticHero)).toBeSuccessfulCommand();

    const pending = testEngine.asServer().getState().G.pendingEffects[0];
    expect(pending).toBeDefined();
    expect(pending?.chooserId).toBe(PLAYER_TWO);
    expect(pending?.resolutionInput?.targets ?? []).toEqual([]);
    expect(pending?.selectionContext?.currentSelection.targets ?? []).toEqual([]);
    expect(
      testEngine.asPlayerTwo().getPendingEffects()[0]?.selectionContext?.currentSelection.targets ??
        [],
    ).toEqual([]);

    expect(testEngine.asPlayerTwo().respondWith(stitchNewDog)).toBeSuccessfulCommand();
    expect(testEngine.getCard(liloGalacticHero)).toBeInZone("discard");
    expect(testEngine.getCard(stitchNewDog)).toBeInZone("discard");
    expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ hand: 0, discard: 1 });
  });

  // CR 6.7.6: the active player performs their part first, then the others in turn order.
  it("asks the active player to discard first when player two plays it", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [liloGalacticHero, mickeyMouseDetective],
        deck: 5,
      },
      {
        hand: [friarTuckPriestOfNottingham, stitchNewDog],
        inkwell: friarTuckPriestOfNottingham.cost,
        deck: 5,
      },
    );

    const playerOne = testEngine.asPlayerOne();
    const playerTwo = testEngine.asPlayerTwo();

    expect(playerOne.passTurn()).toBeSuccessfulCommand();
    expect(playerTwo.playCard(friarTuckPriestOfNottingham)).toBeSuccessfulCommand();
    expect(playerTwo.resolvePendingByCard(friarTuckPriestOfNottingham)).toBeSuccessfulCommand();

    expect(testEngine.asServer().getState().G.pendingEffects[0]?.chooserId).toBe(PLAYER_TWO);
    expect(playerTwo.respondWith(stitchNewDog)).toBeSuccessfulCommand();

    expect(testEngine.asServer().getState().G.pendingEffects[0]?.chooserId).toBe(PLAYER_ONE);
    expect(playerOne.respondWith(liloGalacticHero)).toBeSuccessfulCommand();

    expect(playerOne).toHaveZoneCounts({ hand: 1, discard: 1 });
    expect(playerTwo).toHaveZoneCounts({ hand: 1, discard: 1, play: 1 });
    expect(testEngine.getCard(stitchNewDog)).toBeInZone("discard");
  });
});
