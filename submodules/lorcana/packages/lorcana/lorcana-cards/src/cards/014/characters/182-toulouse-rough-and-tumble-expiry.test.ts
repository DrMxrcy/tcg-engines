import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockSong } from "@tcg/lorcana-engine/testing";
import { toulouseRoughAndTumble } from "./182-toulouse-rough-and-tumble";

// Handoff 3 item 6. "opponents can't play actions until the start of your next turn."
// CR 3.2.1.3: the effect ends in the Ready step of its controller's next turn, not
// at the end of the opponent's turn and not at the next opponent's turn.
// One song definition per player: card refs resolve by definition.
const songP1 = createMockSong({
  id: "toulouse-expiry-song-p1",
  name: "Song P1",
  cost: 1,
  text: "",
});
const songP2 = createMockSong({
  id: "toulouse-expiry-song-p2",
  name: "Song P2",
  cost: 1,
  text: "",
});

describe("Toulouse - Rough and Tumble - expiry turn", () => {
  it("player two's Toulouse blocks player one only during player one's turn, not player two's following turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [songP1], inkwell: 2, deck: 6 },
      { hand: [toulouseRoughAndTumble, songP2], inkwell: 3, deck: 6 },
    );

    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().playCard(toulouseRoughAndTumble)).toBeSuccessfulCommand();
    // The controller itself is never restricted.
    expect(g.asPlayerTwo().playCard(songP2)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asPlayerOne().playCard(songP1)).not.toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(songP1)).toBe("hand");
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asPlayerOne().playCard(songP1)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(songP1)).toBe("discard");
  });
});
