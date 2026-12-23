// Repro: exert-items alternative cost accepts the SAME item four times.
// Place in: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/007/characters/
// Run: bun test --cwd packages/lorcana/lorcana-cards src/cards/007/characters/exert-items-duplicate-cost.test.ts
// Bug proof: the first test FAILS because playCard succeeds (Scrooge enters play for free with ONE item exerted).
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockItem } from "@tcg/lorcana-engine/testing";
import { scroogeMcduckResourcefulMiser } from "./154-scrooge-mcduck-resourceful-miser";

const onlyItem = createMockItem({ id: "dup-only-item", name: "Only Item", cost: 1 });

describe("exert-items alternative cost: duplicate exertTargets", () => {
  it("rejects the same item named four times", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: [onlyItem],
      inkwell: 0,
    });
    const itemId = testEngine.findCardInstanceId(onlyItem, "play");

    const result = testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser, {
      cost: { cost: "exert-items", exertTargets: [itemId, itemId, itemId, itemId] },
    });

    // Expected: refused. Actual (bug): success, Scrooge in play with 1 item exerted, 0 ink.
    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCard(scroogeMcduckResourcefulMiser).zone).toBe("hand");
  });
});
