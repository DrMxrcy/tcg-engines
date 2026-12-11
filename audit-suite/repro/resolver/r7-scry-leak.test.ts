import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
const secretTop = createMockCharacter({ id: "zz-r7-secret-top", name: "ZZSecretTopName", cost: 7 });
const secretSecond = createMockCharacter({ id: "zz-r7-secret-second", name: "ZZSecondName", cost: 6 });
const looker = createMockCharacter({ id: "zz-r7-looker", name: "Looker", cost: 1, abilities: [{ type: "triggered", trigger: { event: "play", on: "SELF", timing: "when" }, effect: { type: "scry", amount: 2, destinations: [{ zone: "hand", min: 0, max: 1 }, { zone: "deck-bottom", remainder: true }] } }] as any });
describe("R7 projected opponent board leaks scry choice", () => {
  it("opponent's board JSON has no looked-at card names while pending", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [looker], inkwell: 1, deck: [secretTop, secretSecond] }, { deck: 3 });
    const ids = [g.findCardInstanceId(secretTop, "deck", PLAYER_ONE), g.findCardInstanceId(secretSecond, "deck", PLAYER_ONE)];
    expect(g.asPlayerOne().playCard(looker)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(looker)).toBeSuccessfulCommand();
    console.log("bagCount", g.asPlayerOne().getBagCount(), "bagEffects", JSON.stringify(g.asPlayerOne().getBagEffects()).slice(0,800));
    console.log("p1 pending", JSON.stringify(g.asPlayerOne().getBoard().pendingEffects).slice(0,800), "zones", JSON.stringify(g.asPlayerOne().getZonesCardCount(PLAYER_ONE)));
    console.log("p2 board names leak:", JSON.stringify(g.asPlayerTwo().getBoard()).includes("ZZSecretTopName"), "keys", Object.keys(g.asPlayerTwo().getBoard()).join(","));
    const p1 = g.asPlayerOne().getBoard();
    expect(p1.pendingEffects.length).toBeGreaterThan(0); // control: choice pending
    const p1json = JSON.stringify(p1);
    expect(p1json.includes("ZZSecretTopName") || ids.some((i) => p1json.includes(i))).toBe(true); // control: controller sees it
    const p2json = JSON.stringify(g.asPlayerTwo().getBoard());
    const p2sel = JSON.stringify(g.asPlayerTwo().getBoard().pendingEffects);
    console.log("P2 pendingEffects", p2sel.slice(0, 1500));
    for (const needle of ["ZZSecretTopName", "ZZSecondName", ...ids]) {
      console.log("needle", needle, "inP2:", p2json.includes(needle));
    }
    expect(p2json.includes("ZZSecretTopName")).toBe(false);
    expect(p2json.includes("ZZSecondName")).toBe(false);
    for (const i of ids) expect(p2json.includes(i)).toBe(false);
  });
});
