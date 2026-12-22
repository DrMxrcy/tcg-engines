// The move's params are the player's answer. The event a trigger remembers and the
// player who chooses belong to the stored trigger, so a move can't replace them.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../../testing";

const quester = createMockCharacter({
  id: "bag-params-quester",
  name: "Quester",
  cost: 2,
  lore: 1,
  abilities: [
    {
      id: "bag-params-quester-1",
      type: "triggered",
      trigger: { event: "quest", on: "SELF", timing: "whenever" },
      effect: {
        type: "optional",
        effect: { type: "gain-lore", amount: { type: "trigger-amount" }, target: "CONTROLLER" },
      },
    } as never,
  ],
});

function questThenAnswer(params: Record<string, unknown>) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: quester, isDrying: false }], deck: 5 },
    { deck: 5 },
  );
  expect(g.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
  const [bagEffect] = g.asPlayerOne().getBagEffects();
  g.executeMoveForView("playerOne", "resolveBag", { args: { bagId: bagEffect!.id, params } });
  return g;
}

describe("resolveBag params", () => {
  it("ignores event data and a chooser sent with the move", () => {
    const honest = questThenAnswer({ resolveOptional: true });
    const forged = questThenAnswer({
      resolveOptional: true,
      chooserPlayerId: PLAYER_TWO,
      eventSnapshot: { triggerAmount: 9 },
    });

    expect(forged.asPlayerOne().getBagCount()).toBe(0);
    expect(forged.getLore(PLAYER_ONE)).toBe(honest.getLore(PLAYER_ONE));
    expect(forged.getLore(PLAYER_TWO)).toBe(0);
  });
});
