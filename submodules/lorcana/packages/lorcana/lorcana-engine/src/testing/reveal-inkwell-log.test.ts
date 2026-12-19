import { describe, expect, it } from "bun:test";
import type { Effect } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from ".";

/**
 * A public inkwell reveal ("you may reveal your inkwell", Hades - Dark
 * Usurper) logs the card ids for every player; the private look (Pongo - Dear
 * Old Dad, Minnie Mouse) keeps the look log with the ids private to its owner.
 */
function questAndReveal(visibility?: "all" | "controller") {
  const revealer = createMockCharacter({
    id: `reveal-inkwell-log-${visibility ?? "default"}`,
    name: "Revealer",
    cost: 1,
    abilities: [
      {
        type: "triggered",
        trigger: { event: "quest", on: "SELF", timing: "whenever" },
        effect: {
          type: "optional",
          chooser: "CONTROLLER",
          effect: {
            type: "reveal-inkwell",
            target: "CONTROLLER",
            ...(visibility ? { visibility } : {}),
          },
        } as Effect,
      },
    ],
  });
  const ink = createMockCharacter({ id: "reveal-inkwell-log-ink", name: "Ink Card", cost: 1 });
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: revealer }], inkwell: [ink, ink], deck: 3 },
    { deck: 3 },
  );
  expect(g.asPlayerOne().quest(revealer)).toBeSuccessfulCommand();
  expect(
    g.asPlayerOne().resolvePendingByCard(revealer, { resolveOptional: true }),
  ).toBeSuccessfulCommand();
  const inkwellIds = g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
  const lastLog = g.asServer().getMoveLogHistory().at(-1);
  return { inkwellIds, lastLog };
}

describe("reveal-inkwell log", () => {
  it("logs a public reveal with the card ids visible to every player", () => {
    const { inkwellIds, lastLog } = questAndReveal("all");

    expect(lastLog?.public).toContainEqual({
      key: "lorcana.effect.revealInkwell",
      values: { playerId: PLAYER_ONE, count: 2, cardIds: inkwellIds },
    });
    expect(lastLog?.public.some((message) => message.key === "lorcana.effect.lookAtInkwell")).toBe(
      false,
    );
    expect(lastLog?.privateByPlayerId).toBeUndefined();
  });

  for (const visibility of [undefined, "controller"] as const) {
    it(`keeps the private look log (${visibility ?? "default"})`, () => {
      const { inkwellIds, lastLog } = questAndReveal(visibility);

      expect(lastLog?.public).toContainEqual({
        key: "lorcana.effect.lookAtInkwell",
        values: { playerId: PLAYER_ONE, count: 2 },
      });
      expect(
        lastLog?.public.some((message) => message.key === "lorcana.effect.revealInkwell"),
      ).toBe(false);
      expect(lastLog?.privateByPlayerId).toEqual({
        [PLAYER_ONE]: [
          {
            key: "lorcana.private.effect.lookAtInkwell.detail",
            values: { playerId: PLAYER_ONE, cardIds: inkwellIds },
          },
        ],
      });
    });
  }
});
