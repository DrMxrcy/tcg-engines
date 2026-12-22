import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { meilinLeeLosingControl } from "./016-meilin-lee-losing-control";

const redPandaCharacter = createMockCharacter({
  id: "meilin-losing-red-panda",
  name: "Red Panda Friend",
  cost: 1,
  classifications: ["Dreamborn", "Red Panda"],
});

const nonRedPandaCharacter = createMockCharacter({
  id: "meilin-losing-non-red-panda",
  name: "Regular Friend",
  cost: 1,
});

const eligibleSong = createMockSong({
  id: "meilin-losing-song",
  name: "Eligible Song",
  cost: 1,
  text: "A song.",
});

const ineligibleAction = createMockAction({
  id: "meilin-losing-action",
  name: "Ineligible Action",
  cost: 1,
});

describe("Meilin Lee - Losing Control", () => {
  it("reveals a Red Panda character from the top 4 cards and puts the rest on bottom", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [meilinLeeLosingControl],
      inkwell: meilinLeeLosingControl.cost,
      deck: [ineligibleAction, redPandaCharacter, nonRedPandaCharacter, eligibleSong],
    });

    expect(testEngine.asPlayerOne().playCard(meilinLeeLosingControl)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(meilinLeeLosingControl, {
        destinations: [
          { zone: "hand", cards: [redPandaCharacter] },
          { zone: "deck-bottom", cards: [eligibleSong, nonRedPandaCharacter, ineligibleAction] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(redPandaCharacter)).toBe("hand");
  });

  it("reveals a song from the top 4 cards and puts the rest on bottom", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [meilinLeeLosingControl],
      inkwell: meilinLeeLosingControl.cost,
      deck: [ineligibleAction, nonRedPandaCharacter, eligibleSong, redPandaCharacter],
    });

    expect(testEngine.asPlayerOne().playCard(meilinLeeLosingControl)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(meilinLeeLosingControl, {
        destinations: [
          { zone: "hand", cards: [eligibleSong] },
          {
            zone: "deck-bottom",
            cards: [redPandaCharacter, nonRedPandaCharacter, ineligibleAction],
          },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(eligibleSong)).toBe("hand");
  });
});

describe("Meilin Lee - Losing Control - RED PANDA POWER limits", () => {
  const fifthCard = createMockCharacter({
    id: "meilin-losing-fifth-card",
    name: "Fifth Card",
    cost: 1,
    classifications: ["Dreamborn", "Red Panda"],
  });

  function lookAtTopFour() {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [meilinLeeLosingControl],
      inkwell: meilinLeeLosingControl.cost,
      // The last entry is the top card, so fifthCard is not looked at.
      deck: [fifthCard, ineligibleAction, redPandaCharacter, nonRedPandaCharacter, eligibleSong],
    });
    expect(testEngine.asPlayerOne().playCard(meilinLeeLosingControl)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(meilinLeeLosingControl),
    ).toBeSuccessfulCommand();
    return testEngine;
  }

  it("rejects other cards, a card below the top 4, and two cards at once", () => {
    const testEngine = lookAtTopFour();

    for (const cards of [
      [ineligibleAction],
      [nonRedPandaCharacter],
      [fifthCard],
      [redPandaCharacter, eligibleSong],
    ]) {
      expect(
        testEngine.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards }] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    }
  });

  it("reveals the card taken and puts the rest on the bottom in the chosen order", () => {
    const testEngine = lookAtTopFour();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [redPandaCharacter] },
          { zone: "deck-bottom", cards: [nonRedPandaCharacter, eligibleSong, ineligibleAction] },
        ],
      }),
    ).toBeSuccessfulCommand();

    // Index 0 is the bottom: the last card put there is the lowest.
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      ineligibleAction.id,
      eligibleSong.id,
      nonRedPandaCharacter.id,
      fifthCard.id,
    ]);
    const takenId = testEngine.findCardInstanceId(redPandaCharacter, "hand", PLAYER_ONE);
    const cardMeta = testEngine.getAuthoritativeState().ctx.zones.private.cardMeta;
    expect(cardMeta[takenId]?.revealed).toBe(true);
  });

  it("may take nothing even with eligible cards", () => {
    const testEngine = lookAtTopFour();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [] },
          {
            zone: "deck-bottom",
            cards: [redPandaCharacter, eligibleSong, nonRedPandaCharacter, ineligibleAction],
          },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE).at(-1)).toBe(fifthCard.id);
  });
});
