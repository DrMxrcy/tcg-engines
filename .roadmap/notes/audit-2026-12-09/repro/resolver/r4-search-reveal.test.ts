import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { dontBeNervous } from "../../012/actions/065-dont-be-nervous";
import { theGlassSlipper } from "../../007/items/044-the-glass-slipper";
import { minnieMouseDrumMajor } from "../../005/characters/015-minnie-mouse-drum-major";
import { minnieMouseCompassionateFriend } from "../../005/characters/024-minnie-mouse-compassionate-friend";

const princess = createMockCharacter({ id: "zz-r4-princess", name: "ZZ Secret Princess", cost: 2, classifications: ["Storyborn", "Princess"] });
const prince = createMockCharacter({ id: "zz-r4-prince", name: "ZZ Prince", cost: 2, classifications: ["Storyborn", "Prince"] });
const filler = createMockCharacter({ id: "zz-r4-filler", name: "ZZ Filler", cost: 1 });

function report(g: any, id: string, label: string) {
  const windows = g.getAuthoritativeState().ctx.zones.reveals.active as any[];
  const logs = [...g.getServerEngine().getRuntime().getMoveLogHistory()].flatMap((e: any) => e.public).map((m: any) => m.key);
  console.log(label, "windows", JSON.stringify(windows), "p2CardVisible", JSON.stringify(g.getBoard("playerTwo").cards[id]), "logKeys", JSON.stringify(logs));
  return windows.filter((w) => w.cardIDs.includes(id));
}
const opponentCanSee = (ws: any[]) => ws.some((w) => w.visibleTo === "all" || (Array.isArray(w.visibleTo) && w.visibleTo.includes(PLAYER_TWO)));

describe("R4 search-deck reveal to all players", () => {
  it("Don't Be Nervous", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [dontBeNervous], inkwell: dontBeNervous.cost, deck: [filler, princess] }, { deck: 2 });
    const id = g.findCardInstanceId(princess, "deck", PLAYER_ONE);
    expect(g.asPlayerOne().playCard(dontBeNervous)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(princess)).toBe("hand"); // control
    const ws = report(g, id, "DBN");
    expect(ws.length).toBeGreaterThan(0);
    expect(opponentCanSee(ws)).toBe(true);
  });
  it("The Glass Slipper", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ deck: [filler, princess], play: [theGlassSlipper, { card: prince, isDrying: false }] }, { deck: 2 });
    const id = g.findCardInstanceId(princess, "deck", PLAYER_ONE);
    expect(g.asPlayerOne().activateAbility(theGlassSlipper, { ability: "SEARCH THE KINGDOM", costs: { exertCharacters: [prince] } })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(princess)).toBe("hand"); // control
    const ws = report(g, id, "SLIPPER");
    expect(ws.length).toBeGreaterThan(0);
    expect(opponentCanSee(ws)).toBe(true);
  });
  it("Minnie Mouse - Drum Major", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ inkwell: 4, hand: [minnieMouseDrumMajor], play: [minnieMouseCompassionateFriend], deck: [filler, princess] }, { deck: 2 });
    const id = g.findCardInstanceId(princess, "deck", PLAYER_ONE);
    const shiftTarget = g.findCardInstanceId(minnieMouseCompassionateFriend, "play", "player_one");
    expect(g.asPlayerOne().playCard(minnieMouseDrumMajor, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(minnieMouseDrumMajor, { resolveOptional: true, targets: [princess] })).toBeSuccessfulCommand();
    const ws = report(g, id, "MINNIE");
    expect(ws.length).toBeGreaterThan(0);
    expect(opponentCanSee(ws)).toBe(true);
  });
});
