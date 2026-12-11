import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { meridaWispConjurer } from "../../013/characters/050-merida-wisp-conjurer";
import { aresGodOfWar } from "../../010/characters/104-ares-god-of-war";

const attacker = createMockCharacter({ id: "t3b-attacker", name: "Attacker", cost: 3, strength: 3, willpower: 3 });
const revived = createMockCharacter({ id: "t3b-revived", name: "Revived", cost: 2, strength: 1, willpower: 1 });
const reviver = createMockCharacter({
  id: "t3b-reviver", name: "Reviver", cost: 2, strength: 1, willpower: 1,
  abilities: [{
    id: "t3b-rev-1", name: "REVIVE", type: "triggered", text: "When banished, play a character from your discard exerted.",
    trigger: { event: "banish", on: "SELF", timing: "when" },
    effect: { type: "play-card", from: "discard", cardType: "character", cost: "free", entersExerted: true },
  }],
} as any);
const hider = createMockCharacter({
  id: "t3b-hider", name: "Hider", cost: 2, strength: 1, willpower: 5,
  abilities: [{
    id: "t3b-hid-1", name: "HIDE", type: "triggered", text: "When challenged, put top card under this.",
    trigger: { event: "challenged", on: "SELF", timing: "when" },
    effect: { type: "put-under", source: "top-of-deck", under: "self" },
  }],
} as any);

describe("T3b", () => {
  it("Merida BECKON must not fire on opponent's turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [meridaWispConjurer, { card: reviver, exerted: true }], discard: [revived], deck: 4 },
      { play: [attacker], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, reviver)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(reviver, { targets: [revived] } as any)).toBeSuccessfulCommand();
    console.log("BAGM0", JSON.stringify(e.asPlayerOne().getBagEffects()).slice(0,300));
    // control: Revived entered play exerted on opp's turn
    expect(e.asPlayerOne().getCardZone(revived)).toBe("play");
    expect(e.isExerted(revived)).toBe(true);
    console.log("BAGM", JSON.stringify(e.asPlayerOne().getBagEffects()).slice(0,400));
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
  it("Ares CALL TO BATTLE must not fire on opponent's turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [aresGodOfWar, { card: hider, exerted: true }], deck: 4 },
      { play: [attacker], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, hider)).toBeSuccessfulCommand();
    console.log("BAGA0", JSON.stringify(e.asPlayerOne().getBagEffects()).slice(0,400));
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(hider)).toBeSuccessfulCommand();
    // control: a card is under Hider
    expect(e.getCardsUnder(hider).length).toBe(1);
    console.log("BAGA", JSON.stringify(e.asPlayerOne().getBagEffects()).slice(0,400));
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});
