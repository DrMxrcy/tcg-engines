import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockLocation } from "../testing";

// BUG-122 repro (scratch, not committed): two DIFFERENT free locations.
describe("BUG-122 repro", () => {
  it("passes the turn instead of moving between two different free locations", () => {
    const mover = createMockCharacter({ id: "loop-mover", name: "Loop Mover", cost: 2 });
    const houseA = createMockLocation({ id: "free-house-a", name: "Free House A", cost: 1, willpower: 5, lore: 0, moveCost: 0 });
    const houseB = createMockLocation({ id: "free-house-b", name: "Free House B", cost: 1, willpower: 5, lore: 0, moveCost: 0 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [houseA, houseB, { card: mover, isDrying: false, atLocation: houseA }], deck: 2 },
      { deck: 2 },
    );
    const startTurn = engine.getTurnNumber();
    let actions = 0;
    for (; actions < 200 && engine.getTurnNumber() === startTurn; actions++) {
      engine.asServer().takeAutomatedActionForCurrentActor();
    }
    console.log("BUG122 actions taken before turn change:", actions, "turn now", engine.getTurnNumber(), "start", startTurn);
    expect(engine.getTurnNumber()).toBe(startTurn + 1);
  });
});
