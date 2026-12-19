import { describe, expect, it } from "bun:test";
import type { CharacterCard, Effect } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockCharacter } from ".";

/**
 * End-to-end coverage for "you win the game" through the real runtime: a
 * quest trigger that may reveal the inkwell, wins with 5 or more differently
 * named Titan characters there, and otherwise exerts the inkwell.
 */
const revealOrExert: Effect = {
  type: "optional",
  chooser: "CONTROLLER",
  effect: {
    type: "sequence",
    steps: [
      { type: "reveal-inkwell", target: "CONTROLLER", visibility: "all" },
      {
        type: "conditional",
        condition: {
          type: "target-query",
          query: {
            selector: "all",
            owner: "you",
            zones: ["inkwell"],
            cardType: "character",
            filters: [{ type: "has-classification", classification: "Titan" }],
          },
          comparison: { operator: "gte", value: 5 },
          countDistinctNames: true,
        },
        then: { type: "win-game" },
        else: { type: "exert-inkwell", target: "CONTROLLER" },
      },
    ],
  },
};

const usurper = createMockCharacter({
  id: "win-game-usurper",
  name: "Usurper",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "quest", on: "SELF", timing: "whenever" },
      effect: revealOrExert,
    },
  ],
});

const titan = (name: string): CharacterCard =>
  createMockCharacter({
    id: `win-game-titan-${name.toLowerCase()}`,
    name,
    cost: 1,
    classifications: ["Storyborn", "Titan"],
  });
const titans = ["Pyros", "Hydros", "Lythos", "Stratos", "Arges"].map(titan);
const notATitan = createMockCharacter({ id: "win-game-not-titan", name: "Not A Titan", cost: 1 });

function questAndChoose(inkwell: CharacterCard[], resolveOptional: boolean) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: usurper }], inkwell, deck: 3 },
    { deck: 3 },
  );
  expect(g.asPlayerOne().quest(usurper)).toBeSuccessfulCommand();
  expect(
    g.asPlayerOne().resolvePendingByCard(usurper, { resolveOptional }),
  ).toBeSuccessfulCommand();
  return g;
}

function inkwellExerted(g: LorcanaMultiplayerTestEngine): boolean[] {
  return g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE).map((id) => g.isExertedByInstance(id));
}

describe("win-game through the runtime", () => {
  it("ends the game with the controller as the winner", () => {
    const g = questAndChoose(titans, true);

    expect(g.getAuthoritativeState().ctx.status).toMatchObject({
      gameEnded: true,
      winner: PLAYER_ONE,
      reason: "Won by card effect (Usurper)",
    });
    expect(inkwellExerted(g)).toEqual([false, false, false, false, false]);
  });

  it("reveals the inkwell to every player", () => {
    const g = questAndChoose([titans[0]!, notATitan], true);
    const ids = g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
    const windows = g.getAuthoritativeState().ctx.zones.reveals.active;

    const window = windows.find(
      (w) => w.visibleTo === "all" && ids.every((id) => w.cardIDs.includes(id)),
    );
    expect(window).toBeDefined();
    // The public reveal is stateID-scoped, so it closes after the effect.
    expect(typeof window?.expiresAtStateID).toBe("number");
  });

  it("keeps the first win when two win effects resolve in one move", () => {
    const doubleWinner = createMockCharacter({
      id: "win-game-double",
      name: "Double Winner",
      cost: 1,
      abilities: [
        {
          type: "triggered",
          trigger: { event: "quest", on: "SELF", timing: "whenever" },
          effect: { type: "sequence", steps: [{ type: "win-game" }, { type: "win-game" }] },
        },
      ],
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: doubleWinner }], deck: 3 },
      { deck: 3 },
    );
    g.asPlayerOne().quest(doubleWinner);
    const pending = g.asPlayerOne().getBagEffects();
    if (pending.length > 0) {
      expect(g.asPlayerOne().resolvePendingByCard(doubleWinner)).toBeSuccessfulCommand();
    }

    expect(g.getAuthoritativeState().ctx.status).toMatchObject({
      gameEnded: true,
      winner: PLAYER_ONE,
      reason: "Won by card effect (Double Winner)",
    });
  });

  it("counts five copies of one Titan name once and exerts the inkwell instead", () => {
    const g = questAndChoose([titans[0]!, titans[0]!, titans[0]!, titans[0]!, titans[0]!], true);

    expect(g.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
    expect(inkwellExerted(g)).toEqual([true, true, true, true, true]);
  });

  it("does not count a non-Titan toward the five names", () => {
    const g = questAndChoose([...titans.slice(0, 4), notATitan], true);

    expect(g.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
    expect(inkwellExerted(g)).toEqual([true, true, true, true, true]);
  });

  it("does nothing when the reveal is declined", () => {
    const g = questAndChoose(titans, false);

    expect(g.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
    expect(inkwellExerted(g)).toEqual([false, false, false, false, false]);
    expect(g.getAuthoritativeState().ctx.zones.reveals.active).toEqual([]);
  });

  it("leaves the opponent's lore win path alone", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 3 }, { deck: 3, lore: 0 });
    expect(g.getAuthoritativeState().ctx.status.gameEnded).not.toBe(true);
    expect(g.getLore(PLAYER_TWO)).toBe(0);
  });
});
