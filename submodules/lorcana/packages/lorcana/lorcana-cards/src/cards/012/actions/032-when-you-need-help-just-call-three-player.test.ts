// CR 1.3.3: "if an opponent has more characters in play than you" holds when any one
// opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { whenYouNeedHelpJustCall } from "./032-when-you-need-help-just-call";

const freeCharacter = createMockCharacter({ id: "wyneh-3p-free", name: "Helper", cost: 4 });
const filler = createMockCharacter({ id: "wyneh-3p-filler", name: "Filler", cost: 1 });

function setup(playerThreeCharacters: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [whenYouNeedHelpJustCall, freeCharacter],
      play: [filler],
      inkwell: whenYouNeedHelpJustCall.cost,
      deck: 2,
    },
    { play: [filler], deck: 2 },
    {
      additionalPlayers: {
        player_three: {
          play: Array.from({ length: playerThreeCharacters }, () => filler),
          deck: 2,
        },
      },
    },
  );
}

describe("When You Need Help, Just Call - three players", () => {
  it("plays a character for free when only the second opponent has more characters", () => {
    const g = setup(2);
    const helperId = g.findCardInstanceId(freeCharacter, "hand", "player_one");

    expect(
      g.asPlayerOne().playCard(whenYouNeedHelpJustCall, {
        resolveOptional: true,
        targets: [helperId],
      }),
    ).toBeSuccessfulCommand();

    expect(g.asPlayerOne().getCardZone(freeCharacter)).toBe("play");
  });

  it("does nothing when no opponent has more characters", () => {
    const g = setup(1);

    expect(g.asPlayerOne().playCard(whenYouNeedHelpJustCall)).toBeSuccessfulCommand();

    expect(g.asPlayerOne().getCardZone(freeCharacter)).toBe("hand");
  });
});
