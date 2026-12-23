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

    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCard(scroogeMcduckResourcefulMiser).zone).toBe("hand");
  });

  it("rejects the same item hidden in nested lists by a raw client", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [scroogeMcduckResourcefulMiser],
      play: [onlyItem],
      inkwell: 0,
    });
    const itemId = testEngine.findCardInstanceId(onlyItem, "play");
    const exertTargets = [
      itemId,
      [itemId],
      [[itemId]],
      [[[itemId]]],
    ] as unknown as (typeof itemId)[];

    const result = testEngine.asPlayerOne().playCard(scroogeMcduckResourcefulMiser, {
      cost: { cost: "exert-items", exertTargets },
    });

    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCard(scroogeMcduckResourcefulMiser).zone).toBe("hand");
  });
});
