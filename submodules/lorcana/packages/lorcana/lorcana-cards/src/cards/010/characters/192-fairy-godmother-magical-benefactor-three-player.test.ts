// "banish chosen opposing character. If you do, their player may reveal the top
// card of their deck ... they may play it for free": their player is the banished
// character's player, here player three.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { fairyGodmotherMagicalBenefactor } from "./192-fairy-godmother-magical-benefactor";

const third = "player_three";

const victim = createMockCharacter({
  id: "fairy-godmother-three-victim",
  name: "Victim",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

const thirdTop = createMockCharacter({
  id: "fairy-godmother-three-top",
  name: "Third Top",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

const secondTop = createMockCharacter({
  id: "fairy-godmother-three-second-top",
  name: "Second Top",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

describe("Fairy Godmother - Magical Benefactor - three players", () => {
  it("STUNNING TRANSFORMATION: the banished character's player reveals and plays their top card", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [fairyGodmotherMagicalBenefactor], inkwell: 10, deck: 5 },
      { deck: [secondTop] },
      { additionalPlayers: { [third]: { play: [victim], deck: [thirdTop] } } },
    );
    const victimId = g.findCardInstanceId(victim, "play", third);

    expect(
      g.asPlayerOne().activateAbility(fairyGodmotherMagicalBenefactor, {
        ability: "Boost",
        preventAutoResolveTriggeredEffects: true,
      }),
    ).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolvePendingByCard(fairyGodmotherMagicalBenefactor, {
        resolveOptional: true,
        targets: [victimId],
      }),
    ).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).getCardZone(victimId)).toBe("discard");

    expect(
      g.asLorcanaPlayer(third).resolveNextPending({ resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      g.asLorcanaPlayer(third).resolveNextPending({
        destinations: [{ zone: "play", cards: [thirdTop] }],
      }),
    ).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(thirdTop)).toBe("play");
    expect(g.asPlayerTwo().getCardZone(secondTop)).toBe("deck");
  });
});
