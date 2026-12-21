import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
} from "../../../testing";

// Stand-in for the Mickey Mouse Coconut until Coconut sources exist:
// "Mickey Mouse character cards in your hand, deck, and discard gain Shift 2 {I}."
const mickeyGrantSource = createMockItem({
  id: "granted-shift-mickey-source",
  name: "Mickey Grant Source",
  cost: 1,
  abilities: [
    {
      id: "granted-shift-mickey-source-1",
      type: "static",
      effect: {
        type: "gain-shift",
        cost: { ink: 2 },
        cardType: "character",
        name: "Mickey Mouse",
        zones: ["hand", "deck", "discard"],
      },
      text: "Mickey Mouse character cards in your hand, deck, and discard gain Shift 2 {I}.",
    },
  ],
});

const mickeyBase = createMockCharacter({
  id: "granted-shift-mickey-base",
  name: "Mickey Mouse",
  version: "True Friend",
  cost: 3,
});

const mickeyWithShift = createMockCharacter({
  id: "granted-shift-mickey-printed",
  name: "Mickey Mouse",
  version: "Artful Rogue",
  cost: 7,
  abilities: [
    {
      id: "granted-shift-mickey-printed-shift",
      type: "keyword",
      keyword: "Shift",
      cost: { ink: 5 },
      text: "Shift 5",
    },
  ],
});

const mickeyWithoutShift = createMockCharacter({
  id: "granted-shift-mickey-plain",
  name: "Mickey Mouse",
  version: "Brave Little Tailor",
  cost: 8,
});

const minnieBase = createMockCharacter({
  id: "granted-shift-minnie-base",
  name: "Minnie Mouse",
  version: "Beloved Princess",
  cost: 2,
});

const minnieWithShift = createMockCharacter({
  id: "granted-shift-minnie-printed",
  name: "Minnie Mouse",
  version: "Musketeer Champion",
  cost: 6,
  abilities: [
    {
      id: "granted-shift-minnie-printed-shift",
      type: "keyword",
      keyword: "Shift",
      cost: { ink: 4 },
      text: "Shift 4",
    },
  ],
});

function exertedInkCount(engine: LorcanaMultiplayerTestEngine): number {
  return engine
    .getCardInstanceIdsInZone("inkwell", PLAYER_ONE)
    .filter((id) => engine.isExertedByInstance(id)).length;
}

describe("granted Shift on cards outside play (gain-shift)", () => {
  it("offers both the printed Shift and the granted Shift 2 for a Mickey Mouse with Shift", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource],
      inkwell: 5,
      deck: 2,
    });
    const player = engine.asPlayerOne();
    const cardId = engine.findCardInstanceId(mickeyWithShift, "hand", PLAYER_ONE);
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);

    const shiftMove = player.getAvailableMoves().find((move) => move.moveId === "shiftCard");
    expect(shiftMove?.selectableCardIds).toContain(cardId);

    const options = player.getMoveOptions("shiftCard", cardId);
    expect(options).toContainEqual({ kind: "card", cardId: baseId });
    expect(options).toContainEqual({ kind: "card", cardId: baseId, grantedShift: true });
  });

  it("offers only the granted Shift 2 when the printed Shift is unaffordable", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource],
      inkwell: 2,
      deck: 2,
    });
    const player = engine.asPlayerOne();
    const cardId = engine.findCardInstanceId(mickeyWithShift, "hand", PLAYER_ONE);
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);

    expect(player.getMoveOptions("shiftCard", cardId)).toEqual([
      { kind: "card", cardId: baseId, grantedShift: true },
    ]);
    expect(
      player.playCard(mickeyWithShift, { cost: { cost: "shift", shiftTarget: baseId } }),
    ).not.toBeSuccessfulCommand();
  });

  it("plays the granted Shift for 2 ink on top of a Mickey Mouse", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource],
      inkwell: 5,
      deck: 2,
    });
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);

    expect(
      engine.asPlayerOne().playCard(mickeyWithShift, {
        cost: { cost: "shift", shiftTarget: baseId, grantedShift: true },
      }),
    ).toBeSuccessfulCommand();

    expect(engine.asPlayerOne().getCardZone(mickeyWithShift)).toBe("play");
    expect(engine.getCardsUnder(mickeyWithShift)).toContain(baseId);
    expect(exertedInkCount(engine)).toBe(2);
  });

  it("still plays the printed Shift for its printed cost", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource],
      inkwell: 5,
      deck: 2,
    });
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);

    expect(
      engine.asPlayerOne().playCard(mickeyWithShift, {
        cost: { cost: "shift", shiftTarget: baseId },
      }),
    ).toBeSuccessfulCommand();

    expect(engine.getCardsUnder(mickeyWithShift)).toContain(baseId);
    expect(exertedInkCount(engine)).toBe(5);
  });

  it("gives Shift 2 to a Mickey Mouse without printed Shift", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithoutShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource],
      inkwell: 2,
      deck: 2,
    });
    const player = engine.asPlayerOne();
    const cardId = engine.findCardInstanceId(mickeyWithoutShift, "hand", PLAYER_ONE);
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);

    expect(player.getMoveOptions("shiftCard", cardId)).toEqual([
      { kind: "card", cardId: baseId, grantedShift: true },
    ]);
    expect(
      player.playCard(mickeyWithoutShift, { cost: { cost: "shift", shiftTarget: baseId } }),
    ).toBeSuccessfulCommand();
    expect(engine.getCardsUnder(mickeyWithoutShift)).toContain(baseId);
    expect(exertedInkCount(engine)).toBe(2);
  });

  it("does not grant Shift without a source, to other names, or to the opponent's cards", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [mickeyWithoutShift, minnieWithShift],
        play: [
          { card: mickeyBase, isDrying: false },
          { card: minnieBase, isDrying: false },
        ],
        inkwell: 3,
        deck: 2,
      },
      {
        hand: [mickeyWithoutShift],
        play: [mickeyGrantSource],
        deck: 2,
      },
    );
    const player = engine.asPlayerOne();
    const mickeyId = engine.findCardInstanceId(mickeyWithoutShift, "hand", PLAYER_ONE);
    const minnieId = engine.findCardInstanceId(minnieWithShift, "hand", PLAYER_ONE);
    const mickeyBaseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieBaseId = engine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(player.getMoveOptions("shiftCard", mickeyId)).toEqual([]);
    expect(player.getMoveOptions("shiftCard", minnieId)).toEqual([]);
    expect(
      player.playCard(mickeyWithoutShift, {
        cost: { cost: "shift", shiftTarget: mickeyBaseId, grantedShift: true },
      }),
    ).not.toBeSuccessfulCommand();
    expect(
      player.playCard(minnieWithShift, {
        cost: { cost: "shift", shiftTarget: minnieBaseId, grantedShift: true },
      }),
    ).not.toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(1);
  });

  it("does not grant Shift to the same player's cards with another name", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithoutShift, minnieWithShift],
      play: [
        { card: mickeyBase, isDrying: false },
        { card: minnieBase, isDrying: false },
        mickeyGrantSource,
      ],
      inkwell: 2,
      deck: 2,
    });
    const player = engine.asPlayerOne();
    const mickeyId = engine.findCardInstanceId(mickeyWithoutShift, "hand", PLAYER_ONE);
    const minnieId = engine.findCardInstanceId(minnieWithShift, "hand", PLAYER_ONE);
    const mickeyBaseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieBaseId = engine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(player.getMoveOptions("shiftCard", mickeyId)).toEqual([
      { kind: "card", cardId: mickeyBaseId, grantedShift: true },
    ]);
    expect(player.getMoveOptions("shiftCard", minnieId)).toEqual([]);
    expect(
      player.playCard(minnieWithShift, {
        cost: { cost: "shift", shiftTarget: minnieBaseId, grantedShift: true },
      }),
    ).not.toBeSuccessfulCommand();
    expect(player.getCardZone(minnieWithShift)).toBe("hand");
  });

  it("applies Shift cost reductions to the granted Shift", () => {
    const shiftReducer = createMockItem({
      id: "granted-shift-reducer",
      name: "Shift Reducer",
      cost: 1,
      abilities: [
        {
          id: "granted-shift-reducer-1",
          type: "static",
          text: "Your characters cost 1 ink less to shift.",
          effect: {
            type: "cost-reduction",
            amount: 1,
            cardType: "character",
            playMethod: "shift",
          },
        },
      ],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource, shiftReducer],
      inkwell: 1,
      deck: 2,
    });
    const player = engine.asPlayerOne();
    const cardId = engine.findCardInstanceId(mickeyWithShift, "hand", PLAYER_ONE);
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);

    expect(player.getMoveOptions("shiftCard", cardId)).toEqual([
      { kind: "card", cardId: baseId, grantedShift: true },
    ]);
    expect(
      player.playCard(mickeyWithShift, {
        cost: { cost: "shift", shiftTarget: baseId, grantedShift: true },
      }),
    ).toBeSuccessfulCommand();
    expect(engine.getCardsUnder(mickeyWithShift)).toContain(baseId);
    expect(exertedInkCount(engine)).toBe(1);
  });

  it("lets the bot find and play the granted Shift without stalling", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyWithoutShift],
      play: [{ card: mickeyBase, isDrying: false }, mickeyGrantSource],
      inkwell: 2,
      deck: 3,
    });
    const cardId = engine.findCardInstanceId(mickeyWithoutShift, "hand", PLAYER_ONE);
    const baseId = engine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE) as CardInstanceId;

    const shiftCandidates = engine
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.filter(
        (candidate) =>
          candidate.family === "playCard" &&
          candidate.cardId === cardId &&
          typeof candidate.cost === "object" &&
          candidate.cost.cost === "shift",
      );
    expect(
      shiftCandidates.map((candidate) => candidate.family === "playCard" && candidate.cost),
    ).toEqual([{ cost: "shift", shiftTarget: baseId, grantedShift: true }]);

    for (let step = 0; step < 20 && engine.getActivePlayer() === PLAYER_ONE; step += 1) {
      const result = engine.asPlayerOne().takeAutomatedAction();
      expect(result.finalResult.success).toBe(true);
    }
    expect(engine.getActivePlayer()).toBe(PLAYER_TWO);
  });
});
