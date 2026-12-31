import { describe, expect, it } from "bun:test";

import {
  buildFixtureTestRouteHref,
  buildRegressionFixtureTestRouteHref,
  loadFixtureForTestRoute,
  REGRESSION_FIXTURE_INDEX_ROUTE,
  resolveFixtureForTestRoute,
} from "./test-routes.js";
import { resolveRegressionFixtureForTestRoute } from "./regression-test-routes.js";
import { SET13_MANUAL_VALIDATION_FIXTURE_IDS } from "../fixtures/set13-manual-validation.js";
import { USER_REPORT_FIXTURE_IDS } from "../fixtures/user-report-fixes.js";

describe("test-routes", () => {
  it("builds fixture routes under /tests", () => {
    expect(buildFixtureTestRouteHref("card-states")).toBe("/tests/card-states");
    expect(buildFixtureTestRouteHref("player-selection")).toBe("/tests/player-selection");
  });

  it("builds regression fixture routes under /tests/regressions", () => {
    expect(buildRegressionFixtureTestRouteHref("ward-hidden-zone-selection")).toBe(
      "/tests/regressions/ward-hidden-zone-selection",
    );
    expect(REGRESSION_FIXTURE_INDEX_ROUTE).toBe("/tests/regressions");
  });

  it("resolves registered fixtures for dynamic test routes", () => {
    const fixture = resolveFixtureForTestRoute("card-states");

    expect(fixture?.id).toBe("card-states");
    expect(fixture?.name).toBe("Card States Demo");
  });

  it("resolves the modal abilities fixture route", () => {
    const fixture = resolveFixtureForTestRoute("modal-abilities");

    expect(fixture?.id).toBe("modal-abilities");
    expect(fixture?.name).toBe("Modal Abilities");
  });

  it("resolves the player-selection fixture route", () => {
    const fixture = resolveFixtureForTestRoute("player-selection");

    expect(fixture?.id).toBe("player-selection");
    expect(fixture?.name).toBe("Player Selection");
  });

  it("resolves the 2026-05-14 daily triage visual fixtures", () => {
    const fixtureIds = [
      "triage-2026-05-14-luisa-confident-climber",
      "triage-2026-05-14-bibbidi-bobbidi-boo",
      "triage-2026-05-14-captain-hook-underhanded",
      "triage-2026-05-14-the-family-scattered",
    ];

    for (const fixtureId of fixtureIds) {
      expect(resolveFixtureForTestRoute(fixtureId)?.id).toBe(fixtureId);
      expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
    }
  });

  it("resolves the Hand-in-the-Box Spring-Loaded visual fixture", () => {
    const fixtureId = "triage-2026-05-15-hand-in-the-box-spring-loaded";

    expect(resolveFixtureForTestRoute(fixtureId)?.id).toBe(fixtureId);
    expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
  });

  it("loads the 2026-05-18 Luisa and Mulan move-damage visual fixture", async () => {
    const fixtureId = "triage-2026-05-18-luisa-mulan-move-damage";
    const fixture = await loadFixtureForTestRoute(fixtureId);

    expect(fixture?.id).toBe(fixtureId);
    expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
    expect(fixture?.playerOne.play).toEqual([
      expect.objectContaining({ damage: 0 }),
      expect.objectContaining({ damage: 2 }),
      expect.objectContaining({ damage: 2 }),
    ]);
  });

  it("loads the 2026-05-20 Simba and Cinderella free-play visual fixture", async () => {
    const fixtureId = "triage-2026-05-20-simba-cinderella-free-play";
    const fixture = await loadFixtureForTestRoute(fixtureId);

    expect(fixture?.id).toBe(fixtureId);
    expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
    expect(fixture?.playerOne.inkwell).toBe(3);
    expect(fixture?.playerOne.play).toHaveLength(2);
    expect(fixture?.playerOne.deck).toHaveLength(3);
  });

  it("loads the 2026-05-20 Fergus discard-location visual fixture", async () => {
    const fixtureId = "triage-2026-05-20-fergus-discard-location";
    const fixture = await loadFixtureForTestRoute(fixtureId);

    expect(fixture?.id).toBe(fixtureId);
    expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
    expect(fixture?.playerOne.hand).toEqual([]);
    expect(fixture?.playerOne.play).toHaveLength(1);
    expect(fixture?.playerOne.discard).toHaveLength(1);
  });

  it("resolves the set13 manual validation visual chunks", () => {
    for (const fixtureId of SET13_MANUAL_VALIDATION_FIXTURE_IDS) {
      expect(resolveFixtureForTestRoute(fixtureId)?.id).toBe(fixtureId);
      expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
    }
  });

  it("loads every user-report manual QA fixture", async () => {
    for (const fixtureId of USER_REPORT_FIXTURE_IDS) {
      const fixture = await loadFixtureForTestRoute(fixtureId);

      expect(fixture?.id).toBe(fixtureId);
      expect(fixture?.description).toBeTruthy();
      expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
    }
  });

  it("resolves the Beyond the Horizon empty-hand visual fixture", () => {
    const fixtureId = "triage-2026-05-18-beyond-the-horizon-empty-hand";

    expect(resolveFixtureForTestRoute(fixtureId)?.id).toBe(fixtureId);
    expect(buildFixtureTestRouteHref(fixtureId)).toBe(`/tests/${fixtureId}`);
  });

  it("returns undefined for unknown fixture routes", () => {
    expect(resolveFixtureForTestRoute("does-not-exist")).toBeUndefined();
  });

  it("resolves registered regression fixtures for dynamic test routes", () => {
    const fixture = resolveRegressionFixtureForTestRoute("ward-hidden-zone-selection");

    expect(fixture?.id).toBe("ward-hidden-zone-selection");
    expect(fixture?.name).toBe("Ward Hidden Zone Selection");
  });

  it("resolves the Leviathan's Lair hand-vs-play regression route", () => {
    const fixtureId = "leviathans-lair-hand-vs-play";
    const fixture = resolveRegressionFixtureForTestRoute(fixtureId);

    expect(fixture?.id).toBe(fixtureId);
    expect(buildRegressionFixtureTestRouteHref(fixtureId)).toBe(`/tests/regressions/${fixtureId}`);
  });

  it("resolves the Merida plus Mosquito Bite put-damage regression route", () => {
    const fixtureId = "merida-mosquito-bite-put-damage";
    const fixture = resolveRegressionFixtureForTestRoute(fixtureId);

    expect(fixture?.id).toBe(fixtureId);
    expect(buildRegressionFixtureTestRouteHref(fixtureId)).toBe(`/tests/regressions/${fixtureId}`);
  });

  it("returns undefined for unknown regression fixture routes", () => {
    expect(resolveRegressionFixtureForTestRoute("does-not-exist")).toBeUndefined();
  });
});
