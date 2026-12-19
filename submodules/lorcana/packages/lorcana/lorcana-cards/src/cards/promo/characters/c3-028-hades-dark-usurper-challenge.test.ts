import { describe, expect, it } from "bun:test";
import type { CharacterCard } from "@tcg/lorcana-types";
import { LORCANA_FORMATS, validateDeckForFormat } from "@tcg/lorcana-types";
import { bestDeckAwareLoreRaceAutomatedActionStrategy } from "@tcg/lorcana-engine";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
// The deck validator's real lookup (the server adapter depends on this package,
// so it is imported by path rather than as a dependency).
import { getLorcanaCardFormatLookup } from "../../../../../lorcana-server-adapter/src/card-format-lookup";
import { cardsAuxKv, resolveLorcanaStableIdentity } from "../../../data";
import printingMetadata from "../../../data/cards.aux.printing-metadata.json";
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
      "promo-c3-028a-challenge",
      "promo-c3-028b-challenge",
      "promo-c3-029-challenge",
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

  it("resolves the short id and every printing id to a current stable identity", () => {
    for (const id of [hades.id, ...hades.printings.map((printing) => printing.id)]) {
      expect(resolveLorcanaStableIdentity(id)).toMatchObject({
        kind: "current",
        shortId: hades.id,
        canonicalId: hades.canonicalId,
      });
    }
  });

  it("is filed as a promo, outside every set folder and set id", () => {
    const metadata = printingMetadata as Record<string, { set?: string }>;
    expect(hades.set).toBe("promo");
    for (const printing of hades.printings) {
      expect(printing.setCode).toBe("promo");
      expect(printing.id.startsWith("promo-c3-")).toBe(true);
      expect(metadata[printing.id]?.set).toBe("promo");
    }
  });

  it("is not legal in any constructed format (promo-only, no base set)", () => {
    const metadata = printingMetadata as Record<string, { setRotationState?: string }>;
    const rotationStates = hades.printings.map(
      (printing) => metadata[printing.id]?.setRotationState ?? "",
    );
    expect(rotationStates).toEqual(["None", "None", "None"]);

    const lookup = getLorcanaCardFormatLookup();
    // The lookup knows the card (an unknown card skips the set check) and finds
    // no Lorcana set code for its printings.
    expect(lookup(hades.id)).toMatchObject({
      canonicalId: hades.canonicalId,
      fullName: "Hades - Dark Usurper",
      sets: [],
      rotationStates: ["None"],
    });
    for (const format of Object.values(LORCANA_FORMATS)) {
      const result = validateDeckForFormat([{ cardId: hades.id, quantity: 4 }], lookup, format);
      expect(result.rules.find((rule) => rule.kind === "CARD_SET")?.passed).toBe(false);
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

      const reveal = windows.find(
        (window) =>
          window.visibleTo === "all" && inkwellIds.every((id) => window.cardIDs.includes(id)),
      );
      expect(reveal).toBeDefined();
      // The public reveal closes once the effect is over.
      expect(typeof reveal?.expiresAtStateID).toBe("number");

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      const stillRevealed = testEngine
        .getAuthoritativeState()
        .ctx.zones.reveals.active.some((window) =>
          inkwellIds.some((id) => window.cardIDs.includes(id)),
        );
      expect(stillRevealed).toBe(false);
    });

    it("bot reveals only when it wins (5 Titan names), not with 4", () => {
      for (const [inkwell, wins] of [
        [fiveTitans, true],
        [[...fiveTitans.slice(0, 4), hadesHotheadedRuler], false],
      ] as const) {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [{ card: hades }], inkwell: [...inkwell], deck: 5 },
          { deck: 5 },
        );
        expect(testEngine.asPlayerOne().quest(hades)).toBeSuccessfulCommand();

        const result = testEngine.asServer().takeAutomatedActionForCurrentActor();

        expect(result.selectedCandidate).toMatchObject({ resolveOptional: wins });
        expect(result.finalResult.success).toBe(true);
        expect(testEngine.getAuthoritativeState().ctx.status.gameEnded === true).toBe(wins);
        expect(inkwellExerted(testEngine)).toEqual([false, false, false, false, false]);
      }
    });

    it("a fair bot cannot look at its face-down inkwell (CR 7.5.4), so it declines", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: hades }], inkwell: [...fiveTitans], deck: 5 },
        { deck: 5 },
      );
      expect(testEngine.asPlayerOne().quest(hades)).toBeSuccessfulCommand();

      const result = testEngine.asServer().takeAutomatedActionForCurrentActor({
        strategy: bestDeckAwareLoreRaceAutomatedActionStrategy,
      });

      expect(result.selectedCandidate).toMatchObject({ resolveOptional: false });
      expect(testEngine.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
    });
  });
});
