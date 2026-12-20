import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockSong } from "@tcg/lorcana-engine/testing";
import { toulouseRoughAndTumble } from "./182-toulouse-rough-and-tumble";

// Plan 162. "opponents can't play actions until the start of your next turn."
// "Opponents" is every other player (CR 1.3.5.2), so in a 3-player game both
// opponents are restricted, each until the start of the controller's next turn
// (CR 3.2.1.3). One song definition per player: card refs resolve by definition.
const songP1 = createMockSong({ id: "toulouse-3p-song-p1", name: "Song P1", cost: 1, text: "" });
const songP2 = createMockSong({ id: "toulouse-3p-song-p2", name: "Song P2", cost: 1, text: "" });
const songP3 = createMockSong({ id: "toulouse-3p-song-p3", name: "Song P3", cost: 1, text: "" });

describe("Toulouse - Rough and Tumble - three players", () => {
  it("restricts every opponent until the start of the controller's next turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [songP1], inkwell: 2, deck: 8 },
      { hand: [songP2], inkwell: 2, deck: 8 },
      {
        additionalPlayers: {
          player_three: { hand: [toulouseRoughAndTumble, songP3], inkwell: 3, deck: 8 },
        },
      },
    );
    const p3 = () => g.asLorcanaPlayer("player_three");

    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(p3().playCard(toulouseRoughAndTumble)).toBeSuccessfulCommand();
    // The controller itself is never restricted.
    expect(p3().playCard(songP3)).toBeSuccessfulCommand();
    expect(p3().passTurn()).toBeSuccessfulCommand();

    // Both opponents are blocked on their turns before player three's next turn.
    expect(g.asPlayerOne().playCard(songP1)).not.toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(songP1)).toBe("hand");
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().playCard(songP2)).not.toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(songP2)).toBe("hand");
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    // The restriction ends at the start of player three's next turn.
    expect(p3().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(songP1)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(songP1)).toBe("discard");
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().playCard(songP2)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(songP2)).toBe("discard");
  });
});
