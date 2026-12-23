// Place in: submodules/lorcana/packages/lorcana/lorcana-engine/src/testing/
// Run (from submodules/lorcana): bun test --cwd packages/lorcana/lorcana-engine src/testing/undo-autodrain-draw-barrier.test.ts
// Modelled on undo-triggered-ability.test.ts (same imports); the only change is a MANDATORY draw.
//
// Bug (connection/transport path only): ServerEngine.handleClientMessage runs
// postProcessClientCommand (auto bag drain, runtime.processCommand called directly) and then records
// the transition with the FIRST command's flag (server-engine.ts:241-265 "undoable: result.undoable").
// A draw made by the drained trigger marks a barrier in a result nobody reads, so the play stays
// undoable after the player saw the drawn card.
// Failing output that proves it: canUndo assertion "Expected: false Received: true".
// If the two precondition assertions fail instead (bag 1 / hand 0), the test engine did not
// auto-drain and this repro does not apply.
import { describe, expect, it } from "bun:test";
import { createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine } from "./lorcana-multiplayer-test-engine";

const drawOnPlay = createMockCharacter({
  id: "undo-autodrain-draw-character",
  name: "Undo Autodrain Draw Character",
  cost: 2,
  strength: 2,
  willpower: 2,
  lore: 1,
  abilities: [
    {
      id: "undo-autodrain-draw-character-on-play",
      name: "ON PLAY",
      text: "ON PLAY When you play this character, draw a card.",
      type: "triggered",
      trigger: {
        event: "play",
        on: "SELF",
        timing: "when",
      },
      effect: {
        type: "draw",
        amount: 1,
        target: "CONTROLLER",
      },
    },
  ],
});

describe("undo barrier across an auto-drained trigger", () => {
  it("a play whose mandatory trigger drew a card is not undoable", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [drawOnPlay],
      inkwell: drawOnPlay.cost,
      deck: 2,
    });
    const player = testEngine.asPlayerOne();

    expect(player.playCard(drawOnPlay)).toBeSuccessfulCommand();
    expect(player.getCardZone(drawOnPlay)).toBe("play");
    // Preconditions: the trigger was drained in the same client command and the card was drawn.
    expect(player.getBagCount()).toBe(0);
    expect(player.getZonesCardCount().hand).toBe(1);

    expect(player.canUndo()).toBe(false);
  });
});
