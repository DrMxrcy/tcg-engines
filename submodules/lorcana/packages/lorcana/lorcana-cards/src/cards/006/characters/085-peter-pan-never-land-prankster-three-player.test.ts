// CR 1.3.3: "each opposing player can't gain lore unless one of THEIR
// characters has challenged this turn" exempts only the opponent whose own
// character challenged, not every opponent.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { peterPanNeverLandPrankster } from "./085-peter-pan-never-land-prankster";

const third = "player_three";
const challenger = createMockCharacter({
  id: "peter-nlp-3p-challenger",
  name: "Challenger",
  cost: 1,
  strength: 1,
  willpower: 5,
});
const defender = createMockCharacter({
  id: "peter-nlp-3p-defender",
  name: "Defender",
  cost: 1,
  strength: 0,
  willpower: 5,
});
const everyoneGains = createMockAction({
  id: "peter-nlp-3p-everyone-gains",
  name: "Everyone Gains",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "gain-lore", amount: 1, target: "EACH_PLAYER" } }],
});

describe("Peter Pan - Never Land Prankster - three players", () => {
  it("CAN'T TAKE A JOKE? only lets the opponent whose character challenged gain lore", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: peterPanNeverLandPrankster, exerted: true },
          { card: defender, exerted: true },
        ],
        deck: 4,
      },
      { play: [{ card: challenger, isDrying: false }], hand: [everyoneGains], deck: 4 },
      { additionalPlayers: { [third]: { deck: 4 } } },
    );

    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().challenge(challenger, defender)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().playCard(everyoneGains)).toBeSuccessfulCommand();

    expect(g.getLore(PLAYER_TWO)).toBe(1);
    expect(g.getLore(third)).toBe(0);
  });
});
