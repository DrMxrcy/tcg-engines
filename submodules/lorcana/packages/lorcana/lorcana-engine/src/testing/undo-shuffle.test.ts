import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "./index";

const shuffleBack = createMockAction({
  id: "undo-shuffle-action",
  name: "Shuffle Back",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "shuffle-into-deck",
        intoDeck: "owner",
        target: {
          selector: "chosen",
          count: 1,
          owner: "you",
          zones: ["play"],
          cardTypes: ["character"],
        },
      },
    } as never,
  ],
});
const target = createMockCharacter({ id: "undo-shuffle-target", name: "Target", cost: 1 });

// Plan 292 (CR 1.7.6.2): a shuffle can't be taken back.
describe("undo after a shuffle", () => {
  it("a move that only shuffled a card into the deck can't be undone", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [shuffleBack],
      inkwell: 1,
      play: [target],
      deck: 5,
    });
    const player = engine.asPlayerOne();
    expect(player.playCard(shuffleBack, { targets: [target] })).toBeSuccessfulCommand();
    expect(player.getCardZone(target)).toBe("deck");
    expect(engine.asServer().canUndo(PLAYER_ONE)).toBe(false);
    expect(player.undo().success).toBe(false);
  });
});
