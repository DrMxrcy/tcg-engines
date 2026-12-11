import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
} from "../../../testing";

const body = createMockCharacter({
  id: "gain-keyword-stack-body",
  name: "Stack Body",
  cost: 1,
});

function createResistGrant(id: string, value: number, duration: string) {
  return createMockAction({
    id,
    name: id,
    cost: 1,
    abilities: [
      {
        type: "action",
        effect: {
          type: "gain-keyword",
          keyword: "Resist",
          value,
          duration,
          target: {
            selector: "all",
            count: "all",
            owner: "you",
            zones: ["play"],
            cardTypes: ["character"],
          },
        },
      },
    ] as never,
  });
}

describe("gain-keyword effect: stacking temporary valued keywords (CR 8.1.2)", () => {
  const orders = [
    ["this-turn", "until-start-of-next-turn"],
    ["until-start-of-next-turn", "this-turn"],
  ] as const;

  for (const [firstDuration, secondDuration] of orders) {
    it(`each Resist grant keeps its own duration (${firstDuration} first)`, () => {
      const first = createResistGrant(
        `gain-keyword-stack-first-${firstDuration}`,
        firstDuration === "this-turn" ? 2 : 1,
        firstDuration,
      );
      const second = createResistGrant(
        `gain-keyword-stack-second-${secondDuration}`,
        secondDuration === "this-turn" ? 2 : 1,
        secondDuration,
      );
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [first, second],
          inkwell: 2,
          play: [{ card: body, isDrying: false }],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(engine.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().playCard(second)).toBeSuccessfulCommand();
      // Resist +2 this turn and Resist +1 until the start of your next turn stack.
      expect(engine.getKeywordValue(body, "Resist")).toBe(3);

      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // On the opponent's turn only the "until the start of your next turn" grant remains.
      expect(engine.hasKeyword(body, "Resist")).toBe(true);
      expect(engine.getKeywordValue(body, "Resist")).toBe(1);

      expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(engine.hasKeyword(body, "Resist")).toBe(false);
    });
  }
});
