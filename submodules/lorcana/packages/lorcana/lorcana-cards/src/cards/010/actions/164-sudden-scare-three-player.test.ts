// "Put chosen opposing character into their player's inkwell facedown. That
// player puts the top card of their deck into their inkwell facedown": that player
// is the chosen character's player, here player three.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { suddenScare } from "./164-sudden-scare";

const third = "player_three";

const victim = createMockCharacter({
  id: "sudden-scare-three-victim",
  name: "Victim",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

describe("Sudden Scare - three players", () => {
  it("the chosen character's player puts their top card into their inkwell", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [suddenScare], inkwell: suddenScare.cost, deck: 5 },
      { deck: 5 },
      { additionalPlayers: { [third]: { play: [victim], deck: 5 } } },
    );
    const victimId = g.findCardInstanceId(victim, "play", third);

    expect(g.asPlayerOne().playCard(suddenScare, { targets: [victimId] })).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("inkwell", third)).toHaveLength(2);
    expect(g.getCardInstanceIdsInZone("deck", third)).toHaveLength(4);
    expect(g.getCardInstanceIdsInZone("inkwell", "player_two")).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("deck", "player_two")).toHaveLength(5);
  });
});
