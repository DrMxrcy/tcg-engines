import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
} from "@tcg/lorcana-engine/testing";
import { gantuExperiencedEnforcer } from "../../007/characters/199-gantu-experienced-enforcer";

const action = createMockAction({ id: "m1-action", name: "M1 Action", cost: 3, text: "A Test Action" });

describe("M1 Gantu extra cost is actually paid", () => {
  it("exerts 5 inkwell cards when playing cost-3 action under Gantu (3+2)", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [gantuExperiencedEnforcer],
      hand: [action],
      inkwell: 5,
      deck: 2,
    }, { deck: 2 });
    const ink = () => {
      const ids = t.getCardInstanceIdsInZone("inkwell", "player_one");
      return { total: ids.length, exerted: ids.filter((i) => t.isExertedByInstance(i)).length };
    };
    expect(ink()).toEqual({ total: 5, exerted: 0 });
    expect(t.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(action)).toBe("discard");
    expect(ink().exerted).toBe(5);
  });
});
