/**
 * Plan 180: "whenever you play a damaged character" observers see the entrant as it
 * entered play (CR 6.2.3), even when the game state check banishes it for lethal
 * inherited damage before triggers are checked (CR 1.8, 8.10.4).
 *
 * Engine mock cards only (engine cannot import @tcg/lorcana-cards per AGENTS.md).
 */

import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine, PLAYER_ONE } from "../testing";

const damagedEntrantObserver = createMockCharacter({
  id: "plan180-damaged-entrant-observer",
  name: "Damaged Entrant Observer",
  cost: 2,
  abilities: [
    {
      id: "plan180-observer-1",
      name: "WATCHFUL",
      text: "WATCHFUL Whenever you play a damaged character, you may gain 1 lore.",
      type: "triggered",
      trigger: {
        event: "play",
        on: {
          controller: "you",
          cardType: "character",
          filters: [{ type: "damaged" }],
        },
        timing: "whenever",
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
    },
  ],
});

const lethalShiftBase = createMockCharacter({
  id: "plan180-lethal-shift-base",
  name: "Lethal Shift Hero",
  cost: 2,
  willpower: 3,
});

const lethalShifter = createMockCharacter({
  id: "plan180-lethal-shifter",
  name: "Lethal Shift Hero",
  version: "Fragile",
  cost: 3,
  willpower: 2,
  abilities: [{ keyword: "Shift", text: "Shift 1", type: "keyword", cost: { ink: 1 } }],
});

describe("play triggers on an entrant banished by lethal damage (plan 180)", () => {
  it("a damaged-character play trigger sees a shifted character banished by inherited damage", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [damagedEntrantObserver, { card: lethalShiftBase, damage: 2 }],
      hand: [lethalShifter],
      inkwell: 1,
      deck: 3,
    });

    const shiftTarget = testEngine.findCardInstanceId(lethalShiftBase, "play");
    expect(
      testEngine.asPlayerOne().playCard(lethalShifter, { cost: { cost: "shift", shiftTarget } }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(lethalShifter)).toBe("discard");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    for (const board of [
      testEngine.asPlayerOne().getBoard(),
      testEngine.asPlayerTwo().getBoard(),
      testEngine.asServer().getBoard(),
    ]) {
      expect(JSON.stringify(board.bagEffects)).not.toContain("subjectStateAtPlay");
    }

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(damagedEntrantObserver, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
  });
});
