// "During an opponent's turn" follows the real turn player after a seat is
// skipped (CR 9.2.3): three players, player two leaves on player one's turn,
// so play goes from player one to player three and back to player one.
import { describe, expect, it } from "bun:test";
import type { PlayerId } from "@tcg/lorcana-engine";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { snowWhiteMerryAsTheMorning } from "./037-snow-white-merry-as-the-morning";

const third = "player_three" as PlayerId;
const strongOpponent = createMockCharacter({
  id: "snow-white-3p-strong-opponent",
  name: "Strong Opponent",
  cost: 4,
  strength: 6,
  willpower: 6,
  lore: 1,
});

function setup() {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: strongOpponent, exerted: true, isDrying: false }], deck: 8 },
    { deck: 8 },
    {
      additionalPlayers: {
        [third]: { play: [{ card: snowWhiteMerryAsTheMorning, isDrying: false }], deck: 8 },
      },
    },
  );
  const snowWhite = g.findCardInstanceId(snowWhiteMerryAsTheMorning, "play", third);
  expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.getBoard("authoritative").turnPlayer).toBe(third);
  return { g, snowWhite };
}

describe("Snow White - Merry as the Morning - three players, a seat removed", () => {
  it("does not return when banished in a challenge during her controller's own turn", () => {
    const { g, snowWhite } = setup();

    expect(
      g.asLorcanaPlayer(third).challenge(snowWhiteMerryAsTheMorning, strongOpponent),
    ).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(snowWhite)).toBe("discard");
    expect(g.asLorcanaPlayer(third).getBagCount()).toBe(0);
  });

  it("returns when banished in a challenge during the next opponent's turn", () => {
    const { g, snowWhite } = setup();
    expect(g.asLorcanaPlayer(third).quest(snowWhiteMerryAsTheMorning)).toBeSuccessfulCommand();
    expect(
      g.asLorcanaPlayer(third).resolvePendingByCard(snowWhiteMerryAsTheMorning, {
        resolveOptional: false,
      }),
    ).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);

    expect(g.asPlayerOne().challenge(strongOpponent, snowWhite)).toBeSuccessfulCommand();
    expect(
      g.asLorcanaPlayer(third).resolvePendingByCard(snowWhiteMerryAsTheMorning),
    ).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(snowWhite)).toBe("hand");
  });
});
