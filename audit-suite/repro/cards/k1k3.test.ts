
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { chernabogCreatureOfTheNight } from "../../007/characters/050-chernabog-creature-of-the-night";
import { honeyLemonChemicalGenius } from "../../006/characters/074-honey-lemon-chemical-genius";

const oppA = createMockCharacter({ id: "opp-a", name: "Opp A", cost: 2 });
const oppB = createMockCharacter({ id: "opp-b", name: "Opp B", cost: 2 });
const oppH1 = createMockCharacter({ id: "opp-h1", name: "Opp H1", cost: 2 });
const oppH2 = createMockCharacter({ id: "opp-h2", name: "Opp H2", cost: 2 });

describe("K1 chernabog", () => {
  it("K1a: opponent exerts one of their ready characters", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [chernabogCreatureOfTheNight], inkwell: 5, deck: 3 },
      { play: [oppA, oppB], deck: 3 },
    );
    expect(g.asPlayerOne().playCard(chernabogCreatureOfTheNight)).toBeSuccessfulCommand();
    console.log("K1 pending", JSON.stringify(g.asPlayerOne().getPendingEffects()), "bag", g.asPlayerOne().getBagCount());
    expect(g.asPlayerOne().getCardZone(chernabogCreatureOfTheNight)).toBe("play");
    // drive any pending resolution
    // the opponent chooses which of their ready characters to exert
    expect(g.asPlayerTwo().resolveNextPending({ targets: [oppA] })).toBeSuccessfulCommand();
    console.log("K1 exerted", g.isExerted(oppA), g.isExerted(oppB));
    expect(g.isExerted(oppA) || g.isExerted(oppB)).toBe(true);
  });
  it("K1b: Chernabog himself must not get cant-ready", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [chernabogCreatureOfTheNight], inkwell: 5, deck: 3 },
      { play: [oppA, oppB], deck: 3 },
    );
    expect(g.asPlayerOne().playCard(chernabogCreatureOfTheNight)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(chernabogCreatureOfTheNight)).toBe("play");
    console.log("K1 self cant-ready", g.hasRestriction(chernabogCreatureOfTheNight, "cant-ready"), "opp", g.hasRestriction(oppA,"cant-ready"), g.hasRestriction(oppB,"cant-ready"));
    expect(g.hasRestriction(chernabogCreatureOfTheNight, "cant-ready")).toBe(false);
  });
});

describe("K3 honey lemon", () => {
  it("K3: accepting the optional charges 2 ink", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [honeyLemonChemicalGenius], inkwell: 6, deck: 3 },
      { hand: [oppH1, oppH2], deck: 3 },
    );
    const before = g.asPlayerOne().getAvailableInk("player_one");
    expect(g.asPlayerOne().playCard(honeyLemonChemicalGenius)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(honeyLemonChemicalGenius)).toBe("play");
    const afterPlay = g.asPlayerOne().getAvailableInk("player_one");
    console.log("K3 ink before/afterPlay", before, afterPlay, "pending", JSON.stringify(g.asPlayerOne().getPendingEffects()));
    expect(before - afterPlay).toBe(2);
    const r = g.asPlayerOne().resolvePendingByCard(honeyLemonChemicalGenius, { resolveOptional: true });
    console.log("K3 accept", JSON.stringify(r));
    console.log("K3 pendingP2", JSON.stringify(g.asPlayerTwo().getPendingEffects()));
    const afterAccept = g.asPlayerOne().getAvailableInk("player_one");
    console.log("K3 ink afterAccept", afterAccept);
    expect(afterPlay - afterAccept).toBe(2);
  });
});
