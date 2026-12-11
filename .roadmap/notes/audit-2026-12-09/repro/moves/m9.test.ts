import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { bodyguard } from "../../../helpers/abilities/bodyguard";
import { namaariMorningMist } from "../../002/characters/189-namaari-morning-mist";

const guard = createMockCharacter({ id: "m9-guard", name: "M9 Guard", cost: 1, strength: 1, willpower: 4, abilities: [bodyguard] });
const other = createMockCharacter({ id: "m9-other", name: "M9 Other", cost: 1, strength: 1, willpower: 4 });
const plainAtk = createMockCharacter({ id: "m9-atk", name: "M9 Atk", cost: 1, strength: 2, willpower: 4 });

const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
  { play: [{ card: namaariMorningMist, isDrying: false }, { card: plainAtk, isDrying: false }], deck: 3 },
  { play: [{ card: guard, isDrying: false }, { card: other, exerted: true, isDrying: false }], deck: 3 },
);

describe("M9 ready Bodyguard vs can-challenge-ready attacker", () => {
  it("control: plain attacker may challenge the exerted other (ready Bodyguard is not a legal target)", () => {
    const t = mk();
    expect(t.asPlayerOne().canChallenge(plainAtk, guard)).toBe(false);
    expect(t.asPlayerOne().canChallenge(plainAtk, other)).toBe(true);
  });
  it("Namaari must challenge the ready Bodyguard, not the exerted other", () => {
    const t = mk();
    expect(t.asPlayerOne().canChallenge(namaariMorningMist, guard)).toBe(true); // control: ready bodyguard legal target
    expect(t.asPlayerOne().canChallenge(namaariMorningMist, other)).toBe(false); // rule
  });
});
