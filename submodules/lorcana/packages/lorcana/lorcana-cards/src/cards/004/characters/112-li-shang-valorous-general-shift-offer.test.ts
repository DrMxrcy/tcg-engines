import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { liShangValorousGeneral } from "./112-li-shang-valorous-general";

const shiftBase = createMockCharacter({ id: "li-shang-offer-base", name: "Li Shang", cost: 1 });
const otherCharacter = createMockCharacter({ id: "li-shang-offer-char", name: "Other", cost: 1 });
const otherAction = createMockAction({ id: "li-shang-offer-action", name: "Action", cost: 1 });

function setup(extraHand: (typeof otherCharacter | typeof otherAction)[]) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
    inkwell: 0,
    play: [shiftBase],
    hand: [liShangValorousGeneral, ...extraHand],
    deck: 2,
  });
  const player = testEngine.asPlayerOne();
  const cardId = testEngine.findCardInstanceId(liShangValorousGeneral, "hand", PLAYER_ONE);
  const shiftMove = player.getAvailableMoves().find((move) => move.moveId === "shiftCard");
  return {
    testEngine,
    cardId,
    offered: shiftMove?.selectableCardIds?.includes(cardId) ?? false,
    options: player.getMoveOptions("shiftCard", cardId),
  };
}

describe("Li Shang - Valorous General - Shift: discard a character card", () => {
  it("is not offered when Li Shang is the only card in hand", () => {
    const { offered, options } = setup([]);
    expect(offered).toBe(false);
    expect(options).toEqual([]);
  });

  it("is not offered when no other card has the required type", () => {
    const { offered, options } = setup([otherAction]);
    expect(offered).toBe(false);
    expect(options).toEqual([]);
  });

  it("is offered with the other character card as the only payment", () => {
    const { testEngine, offered, options } = setup([otherCharacter]);
    expect(offered).toBe(true);
    expect(options).toHaveLength(1);
    expect(options[0]).toMatchObject({
      selectableCosts: [
        {
          kind: "discardCards",
          count: 1,
          candidateCardIds: [testEngine.findCardInstanceId(otherCharacter, "hand", PLAYER_ONE)],
        },
      ],
    });
  });
});
