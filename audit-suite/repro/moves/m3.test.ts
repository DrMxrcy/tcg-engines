import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { evasive } from "../../../helpers/abilities/evasive";
import { captainHookRuthlessPirate } from "../../001/characters/107-captain-hook-ruthless-pirate";
import { tropicalRainforestJaguarLair } from "../../005/locations/102-tropical-rainforest-jaguar-lair";
import { mauiSoaringDemigod } from "../../003/characters/113-maui-soaring-demigod";

const target = createMockCharacter({ id: "m3-target", name: "Target", cost: 1, strength: 1, willpower: 3 });
const evasiveGuy = createMockCharacter({ id: "m3-evasive", name: "Evasive Guy", cost: 1, strength: 1, willpower: 5, abilities: [evasive] });
const plain = createMockCharacter({ id: "m3-plain", name: "Plain Guy", cost: 1, strength: 1, willpower: 5 });
const heihei = createMockCharacter({ id: "m3-heihei", name: "HeiHei", cost: 1, strength: 1, willpower: 3 });

describe("M3 Reckless pass-turn", () => {
  it("Hook exerted: opposing Evasive gains Reckless -> cannot pass turn when it can challenge", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: captainHookRuthlessPirate, exerted: true, isDrying: false }], deck: 3 },
      { play: [{ card: evasiveGuy, isDrying: false }], deck: 3 },
    );
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.hasKeyword(evasiveGuy, "Reckless")).toBe(true); // control: static grant is live
    expect(t.asPlayerTwo().canChallenge(evasiveGuy, captainHookRuthlessPirate)).toBe(true); // control: can challenge
    expect(t.asPlayerTwo().passTurn().success).toBe(false);
  });

  it("Tropical Rainforest: opposing damaged char gains Reckless -> cannot pass turn when it can challenge", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [tropicalRainforestJaguarLair, { card: target, exerted: true, isDrying: false }], deck: 3 },
      { play: [{ card: plain, damage: 1, isDrying: false }], deck: 3 },
    );
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.hasKeyword(plain, "Reckless")).toBe(true);
    expect(t.asPlayerTwo().canChallenge(plain, target)).toBe(true);
    expect(t.asPlayerTwo().passTurn().success).toBe(false);
  });

  it("control: printed Reckless blocks pass when it can challenge", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: mauiSoaringDemigod, isDrying: false }], deck: 3 },
      { play: [{ card: target, exerted: true, isDrying: false }], deck: 3 },
    );
    expect(t.asPlayerOne().canChallenge(mauiSoaringDemigod, target)).toBe(true);
    expect(t.asPlayerOne().passTurn().success).toBe(false);
  });

  const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: mauiSoaringDemigod, isDrying: false }, { card: heihei, isDrying: false }], deck: 3 },
    { play: [{ card: target, exerted: true, isDrying: false }], deck: 3 },
  );
  it("control: after HeiHei quests, Maui can quest (so Reckless is lost this turn)", () => {
    const t = mk();
    expect(t.asPlayerOne().quest(heihei)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().quest(mauiSoaringDemigod)).toBeSuccessfulCommand();
  });
  it("Maui lost Reckless this turn (HeiHei quest) -> may pass turn (CR 8.7.3)", () => {
    const t = mk();
    expect(t.asPlayerOne().quest(heihei)).toBeSuccessfulCommand();
    expect(t.isExerted(mauiSoaringDemigod)).toBe(false);
    expect(t.asPlayerOne().canChallenge(mauiSoaringDemigod, target)).toBe(true);
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });
});
