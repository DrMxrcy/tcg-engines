import { describe, expect, it } from "bun:test";
import { createMockCharacter } from "./card-mocks";
import {
  CANONICAL_PLAYER_ONE,
  LorcanaMultiplayerTestEngine,
} from "./lorcana-multiplayer-test-engine";

function characterWithPlayTrigger(id: string, effect: object) {
  return createMockCharacter({
    id,
    name: id,
    cost: 2,
    strength: 2,
    willpower: 2,
    lore: 1,
    abilities: [
      {
        id: `${id}-on-play`,
        name: "ON PLAY",
        text: "ON PLAY When you play this character, something happens.",
        type: "triggered",
        trigger: { event: "play", on: "SELF", timing: "when" },
        effect: effect as never,
      },
    ],
  });
}

const drawOnPlay = characterWithPlayTrigger("undo-autodrain-draw", {
  type: "draw",
  amount: 1,
  target: "CONTROLLER",
});
const revealOnPlay = characterWithPlayTrigger("undo-autodrain-reveal", {
  type: "reveal-and-route",
  target: "CONTROLLER",
  routes: [],
  fallback: { zone: "deck-top" },
});
const loreOnPlay = characterWithPlayTrigger("undo-autodrain-lore", {
  type: "gain-lore",
  amount: 1,
  target: "CONTROLLER",
});

// A mandatory trigger with no choice resolves in the same client command as the play.
describe("undo across an automatically resolved trigger", () => {
  it("a play whose trigger drew a card can't be undone", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [drawOnPlay],
      inkwell: drawOnPlay.cost,
      deck: 2,
    });
    const player = testEngine.asPlayerOne();

    expect(player.playCard(drawOnPlay)).toBeSuccessfulCommand();
    expect(player.getBagCount()).toBe(0);
    expect(player.getZonesCardCount().hand).toBe(1);
    expect(player.canUndo()).toBe(false);
  });

  it("a play whose trigger revealed a card can't be undone", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [revealOnPlay],
      inkwell: revealOnPlay.cost,
      deck: 2,
    });
    const player = testEngine.asPlayerOne();

    expect(player.playCard(revealOnPlay)).toBeSuccessfulCommand();
    expect(player.getBagCount()).toBe(0);
    expect(player.canUndo()).toBe(false);
  });

  it("a play whose trigger showed nothing new is undone together with it", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [loreOnPlay],
      inkwell: loreOnPlay.cost,
      deck: 2,
    });
    const player = testEngine.asPlayerOne();

    expect(player.playCard(loreOnPlay)).toBeSuccessfulCommand();
    expect(player.getBagCount()).toBe(0);
    expect(player.getLore(CANONICAL_PLAYER_ONE)).toBe(1);
    expect(player.canUndo()).toBe(true);

    expect(player.undo()).toBeSuccessfulCommand();
    expect(player.getCardZone(loreOnPlay)).toBe("hand");
    expect(player.getLore(CANONICAL_PLAYER_ONE)).toBe(0);
  });
});
