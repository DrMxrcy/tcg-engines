import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { theQueenConceitedRuler } from "../../009/characters/001-the-queen-conceited-ruler";
import { stitchExperiment626 } from "../../008/characters/166-stitch-experiment-626";

const princess = createMockCharacter({ id: "zz-r1-princess", name: "ZZ Princess", cost: 2, classifications: ["Princess"] });
const hero = createMockCharacter({ id: "zz-r1-hero", name: "ZZ Hero", cost: 2, classifications: ["Hero"] });
const inDiscard = createMockCharacter({ id: "zz-r1-disc", name: "ZZ Disc", cost: 3 });
const inkable = createMockCharacter({ id: "zz-r1-ink", name: "ZZ Inkable", cost: 2, inkable: true });
const uninkable = createMockCharacter({ id: "zz-r1-noink", name: "ZZ Uninkable", cost: 2, inkable: false });

function queenGame(handCard: any) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [theQueenConceitedRuler], hand: handCard === princess ? [princess] : [hero, princess], discard: [inDiscard], deck: 3 },
    { deck: 3 },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerOne().getBagCount()).toBeGreaterThanOrEqual(1);
  return g;
}
function stitchGame(handCard: any) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [handCard], discard: [stitchExperiment626], deck: 3 },
    { deck: 3 },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  return g;
}

describe("R1 discard filters ignored", () => {
  it("control: Queen discards a Princess", () => {
    const g = queenGame(princess);
    const res = g.asPlayerOne().resolvePendingByCard(theQueenConceitedRuler, { resolveOptional: true, targets: [princess] });
    expect(res).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(princess)).toBe("discard");
  });
  it("Queen refuses to discard a non-Princess/Queen character", () => {
    const g = queenGame(hero);
    g.asPlayerOne().resolvePendingByCard(theQueenConceitedRuler, { resolveOptional: true, targets: [hero] });
    expect(g.asPlayerOne().getCardZone(hero)).toBe("hand");
  });
  it("control: Stitch 626 discards an inkable card and enters play", () => {
    const g = stitchGame(inkable);
    const res = g.asPlayerOne().resolvePendingByCard(stitchExperiment626, { resolveOptional: true, targets: [inkable] });
    expect(res).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(inkable)).toBe("discard");
    expect(g.asPlayerOne().getCardZone(stitchExperiment626)).toBe("play");
  });
  it("Stitch 626 refuses to discard an uninkable card", () => {
    const g = stitchGame(uninkable);
    g.asPlayerOne().resolvePendingByCard(stitchExperiment626, { resolveOptional: true, targets: [uninkable] });
    expect(g.asPlayerOne().getCardZone(uninkable)).toBe("hand");
    expect(g.asPlayerOne().getCardZone(stitchExperiment626)).toBe("discard");
  });
});
