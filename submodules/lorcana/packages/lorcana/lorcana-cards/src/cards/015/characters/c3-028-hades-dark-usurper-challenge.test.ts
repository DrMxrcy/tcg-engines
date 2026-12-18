import { describe, expect, it } from "bun:test";
import type { CharacterCard } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { cardsAuxKv } from "../../../data";
import { hydrosIceTitan } from "../../003/characters/039-hydros-ice-titan";
import { stratosTornadoTitan } from "../../003/characters/055-stratos-tornado-titan";
import { hadesHotheadedRuler } from "../../003/characters/174-hades-hotheaded-ruler";
import { lythosRockTitan } from "../../003/characters/180-lythos-rock-titan";
import { pyrosLavaTitan } from "../../003/characters/187-pyros-lava-titan";
import { argesTheCyclops } from "../../004/characters/173-arges-the-cyclops";
import { hadesDarkUsurperC3Challenge as hades } from "./c3-028-hades-dark-usurper-challenge";

const fiveTitans = [
  pyrosLavaTitan,
  hydrosIceTitan,
  stratosTornadoTitan,
  lythosRockTitan,
  argesTheCyclops,
];

function questWithInkwell(inkwell: CharacterCard[], resolveOptional: boolean) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: hades }], inkwell, deck: 5 },
    { deck: 5 },
  );
  expect(testEngine.asPlayerOne().quest(hades)).toBeSuccessfulCommand();
  expect(
    testEngine.asPlayerOne().resolvePendingByCard(hades, { resolveOptional }),
  ).toBeSuccessfulCommand();
  return testEngine;
}

function inkwellExerted(testEngine: LorcanaMultiplayerTestEngine): boolean[] {
  return testEngine
    .getCardInstanceIdsInZone("inkwell", PLAYER_ONE)
    .map((id) => testEngine.isExertedByInstance(id));
}

describe("Hades - Dark Usurper (C3 #28a, #28b, #29)", () => {
  it("has the printed stats", () => {
    expect(hades.name).toBe("Hades");
    expect(hades.version).toBe("Dark Usurper");
    expect(hades.inkType).toEqual(["sapphire"]);
    expect(hades.cost).toBe(8);
    expect(hades.strength).toBe(10);
    expect(hades.willpower).toBe(10);
    expect(hades.lore).toBe(2);
    expect(hades.inkable).toBe(true);
    expect(hades.classifications).toEqual(["Dreamborn", "Villain", "King", "Deity"]);
  });

  it("resolves all three printings to this one definition", () => {
    const printingIds = [
      "set15-c3-028a-challenge",
      "set15-c3-028b-challenge",
      "set15-c3-029-challenge",
    ];
    expect(hades.printings.map((printing) => printing.id)).toEqual(printingIds);
    expect(hades.printings.map((printing) => printing.collectorNumber)).toEqual([
      "28a",
      "28b",
      "29",
    ]);
    for (const printingId of printingIds) {
      expect(cardsAuxKv.printingIdToShortId[printingId]).toBe(hades.id);
    }
  });

  describe("ABOVE THE RULES", () => {
    it("wins the game when the revealed inkwell holds 5 Titan characters with different names", () => {
      const testEngine = questWithInkwell(fiveTitans, true);

      expect(testEngine.getAuthoritativeState().ctx.status).toMatchObject({
        gameEnded: true,
        winner: PLAYER_ONE,
        reason: "Won by card effect (Hades - Dark Usurper)",
      });
      expect(inkwellExerted(testEngine)).toEqual([false, false, false, false, false]);
    });

    it("exerts the inkwell and the game goes on with 4 different Titans", () => {
      const testEngine = questWithInkwell([...fiveTitans.slice(0, 4), hadesHotheadedRuler], true);

      expect(testEngine.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
      expect(inkwellExerted(testEngine)).toEqual([true, true, true, true, true]);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });

    it("counts 5 copies of one Titan as one name and exerts the inkwell", () => {
      const testEngine = questWithInkwell(
        [pyrosLavaTitan, pyrosLavaTitan, pyrosLavaTitan, pyrosLavaTitan, pyrosLavaTitan],
        true,
      );

      expect(testEngine.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
      expect(inkwellExerted(testEngine)).toEqual([true, true, true, true, true]);
    });

    it("does nothing when the reveal is declined", () => {
      const testEngine = questWithInkwell(fiveTitans, false);

      expect(testEngine.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
      expect(inkwellExerted(testEngine)).toEqual([false, false, false, false, false]);
      expect(testEngine.getAuthoritativeState().ctx.zones.reveals.active).toEqual([]);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });

    it("reveals the inkwell to both players", () => {
      const testEngine = questWithInkwell([pyrosLavaTitan, hadesHotheadedRuler], true);
      const inkwellIds = testEngine.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
      const windows = testEngine.getAuthoritativeState().ctx.zones.reveals.active;

      expect(
        windows.some(
          (window) =>
            window.visibleTo === "all" && inkwellIds.every((id) => window.cardIDs.includes(id)),
        ),
      ).toBe(true);
    });
  });
});
