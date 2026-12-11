import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
const body = createMockCharacter({ id: "zz-r6-body", name: "ZZ Body", cost: 1 });
const gain = (id: string, value: number, duration: string) => createMockAction({ id, name: id, cost: 1, abilities: [{ type: "action", effect: { type: "gain-keyword", keyword: "Resist", value, duration, target: { selector: "all", count: "all", owner: "you", zones: ["play"], cardTypes: ["character"] } } }] as any });
const turnResist2 = gain("zz-r6-a", 2, "this-turn");
const untilNext1 = gain("zz-r6-b", 1, "until-start-of-next-turn");
describe("R6 temporary Resist stacking with different expiries", () => {
  it("opponent's turn: only Resist +1 remains", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [turnResist2, untilNext1], inkwell: 2, play: [{ card: body, isDrying: false }], deck: 3 }, { deck: 3 });
    expect(g.asPlayerOne().playCard(turnResist2)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(untilNext1)).toBeSuccessfulCommand();
    expect(g.getKeywordValue(body, "Resist")).toBe(3); // control: both active this turn
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    console.log("R6 resist on opp turn", g.getKeywordValue(body, "Resist"), g.hasKeyword(body, "Resist"));
    expect(g.getKeywordValue(body, "Resist")).toBe(1);
  });
});
