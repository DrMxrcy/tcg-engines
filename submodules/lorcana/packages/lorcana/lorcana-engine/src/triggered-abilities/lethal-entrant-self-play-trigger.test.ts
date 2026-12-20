/**
 * Plan 182: a self play trigger written "This character may enter play exerted to [effect]"
 * has no "if" clause (CR 6.2.4 does not apply). When the card leaves play before the trigger
 * is checked or resolved (lethal inherited damage, CR 1.8 / 8.10.2), it reads the card's last
 * known state, exerted (CR 6.7.6).
 *
 * Engine mock cards only (engine cannot import @tcg/lorcana-cards per AGENTS.md).
 */

import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine, PLAYER_ONE } from "../testing";

const lethalShiftBase = createMockCharacter({
  id: "plan182-lethal-shift-base",
  name: "Lethal Self Hero",
  cost: 2,
  willpower: 3,
});

const exertedEntryShifter = createMockCharacter({
  id: "plan182-exerted-entry-shifter",
  name: "Lethal Self Hero",
  version: "Fragile",
  cost: 3,
  willpower: 2,
  abilities: [
    { keyword: "Shift", text: "Shift 1", type: "keyword", cost: { ink: 1 } },
    {
      id: "plan182-shifter-1",
      name: "EAGER",
      type: "static",
      text: "EAGER This character may enter play exerted to gain 1 lore.",
      effect: { type: "restriction", restriction: "may-enter-play-exerted", target: "SELF" },
    },
    {
      id: "plan182-shifter-2",
      name: "EAGER",
      type: "triggered",
      text: "EAGER This character may enter play exerted to gain 1 lore.",
      trigger: { event: "play", on: "SELF", timing: "when" },
      condition: { type: "is-exerted" },
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
  ],
});

function setup(baseExerted: boolean) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
    play: [{ card: lethalShiftBase, damage: 2, exerted: baseExerted }],
    hand: [exertedEntryShifter],
    inkwell: 1,
    deck: 3,
  });
  const shiftTarget = testEngine.findCardInstanceId(lethalShiftBase, "play");
  expect(
    testEngine.asPlayerOne().playCard(exertedEntryShifter, {
      cost: { cost: "shift", shiftTarget },
      resolveOptional: false,
    }),
  ).toBeSuccessfulCommand();
  expect(testEngine.asPlayerOne().getCardZone(exertedEntryShifter)).toBe("discard");
  return testEngine;
}

describe("self play trigger on an entrant banished by lethal damage (plan 182)", () => {
  it("an exerted-entry payoff resolves when the shifted character entered exerted (CR 8.10.2)", () => {
    const testEngine = setup(true);
    expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
  });

  it("the payoff does not happen when the shifted character entered ready", () => {
    const testEngine = setup(false);
    expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
  });
});
