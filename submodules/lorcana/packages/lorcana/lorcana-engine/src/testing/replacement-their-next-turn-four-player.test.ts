// CR 6.1.13 durations: "during their next turn" lasts for the next turn of the
// affected card's player. A replacement effect registered with that duration
// must use the same seat distance as other effects: with four players the
// target owner's next turn may be two or three turns away, not the next turn.

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from ".";

const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;

const shield = createMockAction({
  id: "replacement-their-next-turn-shield",
  name: "Shield",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "sequence",
        steps: [
          { type: "select-target", target: "CHOSEN_OPPOSING_CHARACTER" },
          {
            type: "create-replacement-effect",
            duration: "their-next-turn",
            replacement: {
              type: "prevent-damage",
              eventKinds: ["deal-damage", "challenge-damage"],
              targetRef: "chosen-card",
              consumeOnApply: true,
            },
          },
        ],
      },
    },
  ],
});
const zap = createMockAction({
  id: "replacement-their-next-turn-zap",
  name: "Zap",
  cost: 0,
  abilities: [
    { type: "action", effect: { type: "deal-damage", amount: 1, target: "CHOSEN_CHARACTER" } },
  ],
});
const guardThree = createMockCharacter({
  id: "replacement-their-next-turn-p3",
  name: "Guard Three",
  cost: 1,
  willpower: 5,
});
const guardFour = createMockCharacter({
  id: "replacement-their-next-turn-p4",
  name: "Guard Four",
  cost: 1,
  willpower: 5,
});

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [shield], deck: 8 },
    { hand: [zap], deck: 8 },
    {
      additionalPlayers: {
        [third]: { hand: [zap], play: [{ card: guardThree, isDrying: false }], deck: 8 },
        [fourth]: { hand: [zap], play: [{ card: guardFour, isDrying: false }], deck: 8 },
      },
    },
  );
}

describe('"during their next turn" replacement effects with four players', () => {
  it("applies on the target owner's next turn, two seats away, not the next turn", () => {
    const g = setup();
    const target = g.findCardInstanceId(guardThree, "play", third);
    expect(g.asPlayerOne().playCard(shield, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    // Player two's turn is not the target owner's turn: damage lands.
    expect(g.asPlayerTwo().playCard(zap, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asServer().getDamage(target)).toBe(1);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    // The target owner's turn: the replacement prevents the damage.
    expect(g.asLorcanaPlayer(third).playCard(zap, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asServer().getDamage(target)).toBe(1);
  });

  it("applies on the target owner's next turn, three seats away", () => {
    const g = setup();
    const target = g.findCardInstanceId(guardFour, "play", fourth);
    expect(g.asPlayerOne().playCard(shield, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(g.asPlayerTwo().playCard(zap, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asServer().getDamage(target)).toBe(1);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).playCard(zap, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asServer().getDamage(target)).toBe(2);
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(fourth).playCard(zap, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asServer().getDamage(target)).toBe(2);
  });
});
