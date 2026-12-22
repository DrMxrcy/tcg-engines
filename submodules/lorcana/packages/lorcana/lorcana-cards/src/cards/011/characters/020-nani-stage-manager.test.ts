import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { naniStageManager } from "./020-nani-stage-manager";

const cheapCharacter = createMockCharacter({
  id: "cheap-char",
  name: "Cheap Character",
  cost: 2,
  classifications: ["Storyborn", "Ally"],
});

const expensiveA = createMockCharacter({
  id: "expensive-a",
  name: "Expensive A",
  cost: 5,
  classifications: ["Storyborn", "Hero"],
});

const expensiveB = createMockCharacter({
  id: "expensive-b",
  name: "Expensive B",
  cost: 4,
  classifications: ["Dreamborn", "Villain"],
});

const expensiveC = createMockCharacter({
  id: "expensive-c",
  name: "Expensive C",
  cost: 6,
  classifications: ["Storyborn", "Hero"],
});

describe("Nani - Stage Manager", () => {
  it("THAT'S YOUR CUE - reveals a character with cost 2 or less to hand, puts rest on bottom", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [naniStageManager],
      inkwell: naniStageManager.cost,
      deck: [expensiveA, cheapCharacter, expensiveB, expensiveC],
    });

    expect(testEngine.asPlayerOne().playCard(naniStageManager)).toBeSuccessfulCommand();

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(testEngine.asPlayerOne().resolvePendingByCard(naniStageManager)).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [cheapCharacter] },
          { zone: "deck-bottom", cards: [expensiveC, expensiveB, expensiveA] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(cheapCharacter)).toBe("hand");
  });

  it("THAT'S YOUR CUE - allows putting all cards on bottom if no valid character is chosen", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [naniStageManager],
      inkwell: naniStageManager.cost,
      deck: [expensiveA, cheapCharacter, expensiveB, expensiveC],
    });

    expect(testEngine.asPlayerOne().playCard(naniStageManager)).toBeSuccessfulCommand();

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(testEngine.asPlayerOne().resolvePendingByCard(naniStageManager)).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [] },
          {
            zone: "deck-bottom",
            cards: [expensiveC, expensiveB, cheapCharacter, expensiveA],
          },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(cheapCharacter)).toBe("deck");
  });

  it("THAT'S YOUR CUE - cannot tutor a character with cost greater than 2", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [naniStageManager],
      inkwell: naniStageManager.cost,
      deck: [expensiveA, expensiveB, expensiveC, cheapCharacter],
    });

    expect(testEngine.asPlayerOne().playCard(naniStageManager)).toBeSuccessfulCommand();

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(testEngine.asPlayerOne().resolvePendingByCard(naniStageManager)).toBeSuccessfulCommand();

    // Only cheapCharacter (cost 2) can go to hand, not the expensive ones
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [cheapCharacter] },
          { zone: "deck-bottom", cards: [expensiveC, expensiveB, expensiveA] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(cheapCharacter)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(expensiveA)).toBe("deck");
    expect(testEngine.asPlayerOne().getCardZone(expensiveB)).toBe("deck");
    expect(testEngine.asPlayerOne().getCardZone(expensiveC)).toBe("deck");
  });
});

describe("Nani - Stage Manager - THAT'S YOUR CUE limits", () => {
  const cheapAction = createMockAction({ id: "nani-cheap-action", name: "Cheap Action", cost: 1 });
  const costThree = createMockCharacter({ id: "nani-cost-three", name: "Cost Three", cost: 3 });
  const secondCheap = createMockCharacter({
    id: "nani-second-cheap",
    name: "Second Cheap",
    cost: 1,
  });
  const fifthCard = createMockCharacter({ id: "nani-fifth-card", name: "Fifth Card", cost: 1 });

  function lookAtTopFour() {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [naniStageManager],
      inkwell: naniStageManager.cost,
      // The last entry is the top card, so fifthCard is not looked at.
      deck: [fifthCard, cheapAction, costThree, cheapCharacter, secondCheap],
    });
    expect(testEngine.asPlayerOne().playCard(naniStageManager)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().resolvePendingByCard(naniStageManager)).toBeSuccessfulCommand();
    return testEngine;
  }

  it("rejects a cost 3 character, a cheap action, the fifth card, and two cards at once", () => {
    const testEngine = lookAtTopFour();

    for (const cards of [[costThree], [cheapAction], [fifthCard], [cheapCharacter, secondCheap]]) {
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
          { zone: "hand", cards: [cheapCharacter] },
          { zone: "deck-bottom", cards: [costThree, secondCheap, cheapAction] },
        ],
      }),
    ).toBeSuccessfulCommand();

    // Index 0 is the bottom: the last card put there is the lowest.
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      cheapAction.id,
      secondCheap.id,
      costThree.id,
      fifthCard.id,
    ]);
    const takenId = testEngine.findCardInstanceId(cheapCharacter, "hand", PLAYER_ONE);
    const cardMeta = testEngine.getAuthoritativeState().ctx.zones.private.cardMeta;
    expect(cardMeta[takenId]?.revealed).toBe(true);
  });
});
