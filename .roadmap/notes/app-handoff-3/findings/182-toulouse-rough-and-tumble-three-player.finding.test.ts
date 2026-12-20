import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockSong } from "@tcg/lorcana-engine/testing";
import { toulouseRoughAndTumble } from "./182-toulouse-rough-and-tumble";

// Handoff 3 item 6. "opponents can't play actions until the start of your next turn."
// CR 3.2.1.3: the effect ends in the Ready step of its controller's next turn, not
// at the end of the opponent's turn and not at the next opponent's turn.
// "opponents" = every opponent (CR 1.2.x multiplayer wording); in a 3-player game both
// player_two and player_three are restricted.
const third = "player_three";
// One song definition per player: card refs resolve by definition.
const songP1 = createMockSong({ id: "toulouse-expiry-song-p1", name: "Song P1", cost: 1, text: "" });
const songP2 = createMockSong({ id: "toulouse-expiry-song-p2", name: "Song P2", cost: 1, text: "" });
const songP3 = createMockSong({ id: "toulouse-expiry-song-p3", name: "Song P3", cost: 1, text: "" });

describe("Toulouse - Rough and Tumble - expiry turn", () => {
  it("three players: blocks both opponents through each of their turns, ends at the start of the controller's next turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [toulouseRoughAndTumble], inkwell: toulouseRoughAndTumble.cost, deck: 6 },
      { hand: [songP2], inkwell: 2, deck: 6 },
      { additionalPlayers: { [third]: { hand: [songP3], inkwell: 2, deck: 6 } } },
    );

    expect(g.asPlayerOne().playCard(toulouseRoughAndTumble)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(g.asPlayerTwo().playCard(songP2)).not.toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(songP2)).toBe("hand");
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.getBoard("authoritative").turnPlayer).toBe(third);
    expect(g.asLorcanaPlayer(third).playCard(songP3)).not.toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", third).length).toBeGreaterThan(0);
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();

    // Controller's next turn started: the restriction is gone for everyone.
    expect(g.getBoard("authoritative").turnPlayer).toBe("player_one");
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().playCard(songP2)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(songP2)).toBe("discard");
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).playCard(songP3)).toBeSuccessfulCommand();
  });
});
