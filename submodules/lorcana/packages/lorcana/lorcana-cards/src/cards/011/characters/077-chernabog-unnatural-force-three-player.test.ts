// "shuffle chosen opposing character into their player's deck. If you do, that
// player may play a character from their discard for free": that player is the
// chosen character's player, here player three.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { chernabogUnnaturalForce } from "./077-chernabog-unnatural-force";

const third = "player_three";

const victim = createMockCharacter({
  id: "chernabog-three-victim",
  name: "Victim",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

const thirdDiscard = createMockCharacter({
  id: "chernabog-three-third-discard",
  name: "Third Discard",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

const secondDiscard = createMockCharacter({
  id: "chernabog-three-second-discard",
  name: "Second Discard",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

describe("Chernabog - Unnatural Force - three players", () => {
  it("DARK DANCE: the chosen character's player may play a character from their discard", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [chernabogUnnaturalForce], inkwell: chernabogUnnaturalForce.cost, deck: 5 },
      { discard: [secondDiscard], deck: 5 },
      { additionalPlayers: { [third]: { play: [victim], discard: [thirdDiscard], deck: 5 } } },
    );
    const victimId = g.findCardInstanceId(victim, "play", third);

    expect(g.asPlayerOne().playCard(chernabogUnnaturalForce)).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolvePendingByCard(chernabogUnnaturalForce, {
        resolveOptional: true,
        targets: [victimId],
      }),
    ).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("deck", third)).toContain(victimId);

    expect(
      g.asLorcanaPlayer(third).resolveNextPending({
        resolveOptional: true,
        targets: [thirdDiscard],
      }),
    ).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(thirdDiscard)).toBe("play");
    expect(g.asPlayerTwo().getCardZone(secondDiscard)).toBe("discard");
  });
});
