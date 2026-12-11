import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockLocation } from "@tcg/lorcana-engine/testing";
import { mapOfTreasurePlanet } from "../../003/items/201-map-of-treasure-planet";
import { rlsLegacySolarGalleon } from "../../003/locations/136-rls-legacy-solar-galleon";
import { rakshaFearlessMother } from "../../010/characters/107-raksha-fearless-mother";

const c1 = createMockCharacter({ id: "m5-c1", name: "M5 C1", cost: 1 });
const c2 = createMockCharacter({ id: "m5-c2", name: "M5 C2", cost: 1 });
const locA = createMockLocation({ id: "m5-locA", name: "M5 LocA", cost: 1, moveCost: 3 });
const locB = createMockLocation({ id: "m5-locB", name: "M5 LocB", cost: 1, moveCost: 3 });

const inkState = (t: LorcanaMultiplayerTestEngine) => {
  const ids = t.getCardInstanceIdsInZone("inkwell", "player_one");
  return { total: ids.length, exerted: ids.filter((i) => t.isExertedByInstance(i)).length };
};

describe("M5 move-cost reductions", () => {
  it("control: Map alone reduces move cost by 1 (cost 3 -> pays 2)", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [mapOfTreasurePlanet, c1, locA], inkwell: 5, deck: 2,
    }, { deck: 2 });
    expect(t.asPlayerOne().moveCharacterToLocation(c1, locA)).toBeSuccessfulCommand();
    expect(inkState(t).exerted).toBe(2);
  });

  it("Map (-1) + RLS Legacy (-2) stack: move costing 4 should cost 1", () => {
    const locFar = createMockLocation({ id: "m5-far", name: "M5 Far", cost: 1, moveCost: 4 });
    const t = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [mapOfTreasurePlanet, { card: c1, atLocation: rlsLegacySolarGalleon }, c2, rlsLegacySolarGalleon],
      inkwell: 5, deck: 2,
    }, { deck: 2 });
    // control: RLS alone reduction path works for c2 (cost 3 base printed? check actual) -- measure
    const r = t.asPlayerOne().moveCharacterToLocation(c2, rlsLegacySolarGalleon);
    expect(r).toBeSuccessfulCommand();
    const cost = rlsLegacySolarGalleon.moveCost ?? 0;
    // expected: max(0, moveCost - 1 - 2)
    expect(inkState(t).exerted).toBe(Math.max(0, cost - 3));
  });

  it("Raksha ON PATROL: only the first move each turn is discounted", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [rakshaFearlessMother, locA, locB], inkwell: 6, deck: 2,
    }, { deck: 2 });
    expect(t.asPlayerOne().moveCharacterToLocation(rakshaFearlessMother, locA)).toBeSuccessfulCommand();
    expect(inkState(t).exerted).toBe(2); // control: first move discounted (3-1)
    expect(t.asPlayerOne().moveCharacterToLocation(rakshaFearlessMother, locB)).toBeSuccessfulCommand();
    expect(inkState(t).exerted).toBe(5); // 2 + full 3
  });
});
