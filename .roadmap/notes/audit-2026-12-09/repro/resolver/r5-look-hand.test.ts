import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { diabloMaleficentsSpy } from "../../004/characters/071-diablo-maleficents-spy";
import { doloresMadrigalHearsEverything } from "../../012/characters/009-dolores-madrigal-hears-everything";
const secret = createMockCharacter({ id: "zz-r5-secret", name: "ZZ Secret Hand Card", cost: 1 });
function check(src: any, accept: boolean) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [src], inkwell: src.cost }, { hand: [secret] });
  const id = g.getCardInstanceIdsInZone("hand", PLAYER_TWO)[0]!;
  expect(g.asPlayerOne().playCard(src)).toBeSuccessfulCommand();
  if (accept) expect(g.asPlayerOne().resolveOnlyBag({ resolveOptional: true })).toBeSuccessfulCommand();
  expect(g.asPlayerOne().getCardZone(src)).toBe("play"); // control
  const ws = (g.getAuthoritativeState().ctx.zones.reveals.active as any[]).filter((w) => w.cardIDs.includes(id));
  console.log(src.name, "windows", JSON.stringify(ws), "revealedMeta", g.getAuthoritativeState().ctx.zones.private.cardMeta[id]?.revealed);
  expect(ws.length).toBeGreaterThan(0); // control: the look happened
  expect(ws[0].visibleTo).toEqual([PLAYER_ONE]);
}
describe("R5 look at opponent's hand is private to controller", () => {
  it("Diablo - Maleficent's Spy", () => check(diabloMaleficentsSpy, true));
  it("Dolores Madrigal - Hears Everything", () => check(doloresMadrigalHearsEverything, false));
});
