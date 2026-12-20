// CR 6.1.13 durations: "during their next turn" lasts for the next turn of the
// affected card's player. With four players that is not simply the next turn:
// it is the turn of that card's owner, however many seats away they are.

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from ".";

const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;

const hold = createMockAction({
  id: "their-next-turn-hold",
  name: "Hold",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "restriction",
        restriction: "cant-quest",
        target: "CHOSEN_OPPOSING_CHARACTER",
        duration: "their-next-turn",
      },
    },
  ],
});
const questerThree = createMockCharacter({
  id: "their-next-turn-p3",
  name: "Quester Three",
  cost: 1,
});
const questerFour = createMockCharacter({
  id: "their-next-turn-p4",
  name: "Quester Four",
  cost: 1,
});

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [hold], deck: 8 },
    { deck: 8 },
    {
      additionalPlayers: {
        [third]: { play: [{ card: questerThree, isDrying: false }], deck: 8 },
        [fourth]: { play: [{ card: questerFour, isDrying: false }], deck: 8 },
      },
    },
  );
}

describe('"during their next turn" with four players', () => {
  it("lasts for the target owner's next turn, two seats away", () => {
    const g = setup();
    const target = g.findCardInstanceId(questerThree, "play", third);
    expect(g.asPlayerOne().playCard(hold, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).quest(questerThree)).not.toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(fourth).passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    // Their following turn is free again.
    expect(g.asLorcanaPlayer(third).quest(questerThree)).toBeSuccessfulCommand();
  });

  it("lasts for the target owner's next turn, three seats away", () => {
    const g = setup();
    const target = g.findCardInstanceId(questerFour, "play", fourth);
    expect(g.asPlayerOne().playCard(hold, { targets: [target] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(fourth).quest(questerFour)).not.toBeSuccessfulCommand();
  });
});
