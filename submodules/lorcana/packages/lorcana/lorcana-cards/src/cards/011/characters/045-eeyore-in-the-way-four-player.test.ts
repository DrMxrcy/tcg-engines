// "For each opposing player, you may choose a character of theirs. They can't
// ready at the start of their next turn": in a four-player game every chosen
// character stays exerted through its owner's next ready step (CR 6.1.13).
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { eeyoreInTheWay } from "./045-eeyore-in-the-way";

const third = "player_three";
const fourth = "player_four";
const two = createMockCharacter({ id: "eeyore-itw-4p-two", name: "Two", cost: 1 });
const three = createMockCharacter({ id: "eeyore-itw-4p-three", name: "Three", cost: 1 });
const four = createMockCharacter({ id: "eeyore-itw-4p-four", name: "Four", cost: 1 });

describe("Eeyore - In the Way - four players", () => {
  it("SORRY ABOUT THAT: each chosen character can't ready at the start of its owner's next turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [eeyoreInTheWay], inkwell: eeyoreInTheWay.cost, deck: 8 },
      { play: [{ card: two, exerted: true }], deck: 8 },
      {
        additionalPlayers: {
          [third]: { play: [{ card: three, exerted: true }], deck: 8 },
          [fourth]: { play: [{ card: four, exerted: true }], deck: 8 },
        },
      },
    );

    expect(g.asPlayerOne().playCard(eeyoreInTheWay)).toBeSuccessfulCommand();
    for (const target of [two, three, four]) {
      expect(
        g.asPlayerOne().resolvePendingByCard(eeyoreInTheWay, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();
    }

    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.isExerted(two)).toBe(true);

    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.isExerted(three)).toBe(true);

    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.isExerted(four)).toBe(true);
  });
});
