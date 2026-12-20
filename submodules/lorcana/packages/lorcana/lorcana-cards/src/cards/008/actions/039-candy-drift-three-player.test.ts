// "At the end of your turn" is due at the end of the turn of the player who
// played it, also after a seat is skipped (CR 9.2.3): three players, player two
// leaves on player one's turn, so player three takes the next turn.
import { describe, expect, it } from "bun:test";
import type { PlayerId } from "@tcg/lorcana-engine";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { candyDrift } from "./039-candy-drift";

const third = "player_three" as PlayerId;
const buffed = createMockCharacter({ id: "candy-drift-3p-buffed", name: "Buffed", cost: 1 });

describe("Candy Drift - three players, a seat removed", () => {
  it("banishes the chosen character at the end of its controller's turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 8 },
      { deck: 8 },
      {
        additionalPlayers: {
          [third]: { hand: [candyDrift], inkwell: candyDrift.cost, play: [buffed], deck: 8 },
        },
      },
    );
    const target = g.findCardInstanceId(buffed, "play", third);
    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(third);

    expect(
      g.asLorcanaPlayer(third).playCard(candyDrift, { targets: [target] }),
    ).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(target)).toBe("discard");
    expect(g.asServer().getState().G.triggeredAbilities.registrations).toHaveLength(0);
  });
});
