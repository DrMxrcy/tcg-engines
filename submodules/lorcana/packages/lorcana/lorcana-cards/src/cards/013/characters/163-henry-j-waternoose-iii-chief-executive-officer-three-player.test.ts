// CR 1.3.3: "while you have more cards in your inkwell than each opposing player"
// needs more ink than every opponent.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, type TestInitialState } from "@tcg/lorcana-engine/testing";
import { henryJWaternooseIiiChiefExecutiveOfficer } from "./163-henry-j-waternoose-iii-chief-executive-officer";

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [henryJWaternooseIiiChiefExecutiveOfficer], inkwell: 4, deck: 2 },
    { inkwell: 2, deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("Henry J. Waternoose III - Chief Executive Officer - three players", () => {
  it("gets +2 lore and Ward with more ink than every opponent", () => {
    const g = setup({ inkwell: 3 });

    expect(g.asPlayerOne()).toHaveLore({
      card: henryJWaternooseIiiChiefExecutiveOfficer,
      value: henryJWaternooseIiiChiefExecutiveOfficer.lore + 2,
    });
    expect(g.hasKeyword(henryJWaternooseIiiChiefExecutiveOfficer, "Ward")).toBe(true);
  });

  it("gets neither when the second opponent has more ink", () => {
    const g = setup({ inkwell: 5 });

    expect(g.asPlayerOne()).toHaveLore({
      card: henryJWaternooseIiiChiefExecutiveOfficer,
      value: henryJWaternooseIiiChiefExecutiveOfficer.lore,
    });
    expect(g.hasKeyword(henryJWaternooseIiiChiefExecutiveOfficer, "Ward")).toBe(false);
  });
});
