// "put chosen opposing character into their player's inkwell facedown": the
// chosen character's player, here player three (player two is the first opponent).
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { hadesInfernalSchemer } from "./147-hades-infernal-schemer";

const third = "player_three";

const victim = createMockCharacter({
  id: "hades-schemer-three-victim",
  name: "Victim",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

describe("Hades - Infernal Schemer - three players", () => {
  it("IS THERE A DOWNSIDE TO THIS?: the chosen character goes to its own player's inkwell", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [hadesInfernalSchemer], inkwell: hadesInfernalSchemer.cost, deck: 5 },
      { deck: 5 },
      { additionalPlayers: { [third]: { play: [victim], deck: 5 } } },
    );
    const victimId = g.findCardInstanceId(victim, "play", third);

    expect(g.asPlayerOne().playCard(hadesInfernalSchemer)).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolveOnlyBag({ resolveOptional: true, targets: [victimId] }),
    ).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("inkwell", third)).toEqual([victimId]);
    expect(g.getCardInstanceIdsInZone("inkwell", "player_two")).toHaveLength(0);
  });
});
