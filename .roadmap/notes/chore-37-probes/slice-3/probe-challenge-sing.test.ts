import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { i2i } from "../009/actions/130-i2i";
import { nothingWeWontDo } from "../008/actions/147-nothing-we-wont-do";
import { mingLeeGiantRedPanda } from "../013/characters/129-ming-lee-giant-red-panda";
import { princePhillipSwordsmanOfTheRealm } from "../005/characters/083-prince-phillip-swordsman-of-the-realm";
import { scarViciousCheater } from "../002/characters/125-scar-vicious-cheater";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id, name: id, cost: 2, strength: 2, willpower: 3, lore: 1, ...extra });

describe("probe37 Sing Together", () => {
  it("I2I Sing Together 9: total cost 9 sings it (draw 2, gain 2, readies singers, they can't quest); total 8 is refused", () => {
    const a = ch("probe37d-i2i-a", { cost: 5 });
    const b = ch("probe37d-i2i-b", { cost: 4 });
    const c = ch("probe37d-i2i-c", { cost: 4 });
    const ok = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [i2i], play: [a, b], deck: 4 },
      { deck: 4 },
    );
    expect(ok.asPlayerOne().playSongTogether(i2i, [a, b])).toBeSuccessfulCommand();
    expect(ok.asPlayerOne().getCardZone(i2i)).toBe("discard");
    expect(ok.getLore("player_one")).toBe(2);
    expect(ok.getLore("player_two")).toBe(2);
    expect(ok.asPlayerOne().isExerted(a)).toBe(false);
    expect(ok.asPlayerOne().isExerted(b)).toBe(false);
    expect(ok.hasRestriction(a, "cant-quest")).toBe(true);
    expect(ok.hasRestriction(b, "cant-quest")).toBe(true);

    const bad = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [i2i], play: [b, c], deck: 4 },
      { deck: 4 },
    );
    expect(bad.asPlayerOne().playSongTogether(i2i, [b, c]).success).toBe(false);
    expect(bad.asPlayerOne().getCardZone(i2i)).toBe("hand");
  });

  it("I2I: a single singer (< 2 characters sang) gets no ready / can't-quest rider", () => {
    const big = ch("probe37d-i2i-big", { cost: 9 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [i2i], play: [big], deck: 4 }, { deck: 4 });
    expect(e.asPlayerOne().playSongTogether(i2i, [big])).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(big)).toBe(true);
    expect(e.hasRestriction(big, "cant-quest")).toBe(false);
  });

  it("Nothing We Won't Do Sing Together 8: total 8 sings it and readies all your characters; total 7 is refused", () => {
    const a = ch("probe37d-nwwd-a", { cost: 4 });
    const b = ch("probe37d-nwwd-b", { cost: 4 });
    const c = ch("probe37d-nwwd-c", { cost: 3 });
    const ok = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [nothingWeWontDo], play: [a, b], deck: 2 });
    expect(ok.asPlayerOne().playSongTogether(nothingWeWontDo, [a, b])).toBeSuccessfulCommand();
    expect(ok.asPlayerOne().isExerted(a)).toBe(false);
    expect(ok.asPlayerOne().isExerted(b)).toBe(false);
    expect(ok.hasRestriction(a, "cant-quest")).toBe(true);
    expect(ok.asPlayerOne().hasTemporaryAbility(a, "takes-no-damage-from-challenges")).toBe(true);

    const bad = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [nothingWeWontDo], play: [a, c], deck: 2 });
    expect(bad.asPlayerOne().playSongTogether(nothingWeWontDo, [a, c]).success).toBe(false);
    expect(bad.asPlayerOne().getCardZone(nothingWeWontDo)).toBe("hand");
  });
});

describe("probe37 challenge triggers (CR 4.6.2: attacker dry+ready, defender exerted)", () => {
  const exertedDef = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
    ch(id, { strength: 1, willpower: 10, ...extra });

  it("Ming Lee Giant Red Panda PATH OF DESTRUCTION: Temporary Shift over a DRY Ming Lee can challenge, then readies and can't quest", () => {
    const base = ch("probe37d-ming-base", { name: "Ming Lee" });
    const def = exertedDef("probe37d-ming-def");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [mingLeeGiantRedPanda], play: [{ card: base, damage: 2, isDrying: false }], inkwell: 7 },
      { play: [{ card: def, exerted: true }], deck: 1 },
    );
    const shiftTarget = e.findCardInstanceId(base, "play", PLAYER_ONE);
    expect(e.asPlayerOne().playCard(mingLeeGiantRedPanda, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().challenge(mingLeeGiantRedPanda, def)).toBeSuccessfulCommand();
    if (e.asPlayerOne().getBagCount() > 0) {
      expect(e.asPlayerOne().resolvePendingByCard(mingLeeGiantRedPanda)).toBeSuccessfulCommand();
    }
    expect(e.asPlayerOne().isExerted(mingLeeGiantRedPanda)).toBe(false);
    expect(e.hasRestriction(mingLeeGiantRedPanda, "cant-quest")).toBe(true);
  });

  it("Ming Lee Giant Red Panda: shifted over a DRYING base (8.10.2-8.10.4 enters drying) or vs a READY defender, the challenge is refused", () => {
    const base = ch("probe37d-ming-base2", { name: "Ming Lee" });
    const def = exertedDef("probe37d-ming-def2");
    const dryingBase = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [mingLeeGiantRedPanda], play: [{ card: base, isDrying: true }], inkwell: 7 },
      { play: [{ card: def, exerted: true }], deck: 1 },
    );
    const t1 = dryingBase.findCardInstanceId(base, "play", PLAYER_ONE);
    expect(dryingBase.asPlayerOne().playCard(mingLeeGiantRedPanda, { cost: { cost: "shift", shiftTarget: t1 } })).toBeSuccessfulCommand();
    expect(dryingBase.asPlayerOne().challenge(mingLeeGiantRedPanda, def).success).toBe(false);

    const readyDef = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [mingLeeGiantRedPanda], play: [{ card: base, isDrying: false }], inkwell: 7 },
      { play: [def], deck: 1 },
    );
    const t2 = readyDef.findCardInstanceId(base, "play", PLAYER_ONE);
    expect(readyDef.asPlayerOne().playCard(mingLeeGiantRedPanda, { cost: { cost: "shift", shiftTarget: t2 } })).toBeSuccessfulCommand();
    expect(readyDef.asPlayerOne().challenge(mingLeeGiantRedPanda, def).success).toBe(false);
  });

  it("Prince Phillip PRESSING THE ADVANTAGE: ready after challenging a DAMAGED character, stays exerted vs undamaged; drying attacker / ready defender refused", () => {
    const damaged = exertedDef("probe37d-pp-dmg", { willpower: 5 });
    const clean = exertedDef("probe37d-pp-clean", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: princePhillipSwordsmanOfTheRealm, isDrying: false }], deck: 1 },
      { play: [{ card: damaged, exerted: true, damage: 1 }], deck: 1 },
    );
    expect(e.asPlayerOne().challenge(princePhillipSwordsmanOfTheRealm, damaged)).toBeSuccessfulCommand();
    if (e.asPlayerOne().getBagCount() > 0) expect(e.asPlayerOne().resolvePendingByCard(princePhillipSwordsmanOfTheRealm)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(princePhillipSwordsmanOfTheRealm)).toBe(false);

    const e2 = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: princePhillipSwordsmanOfTheRealm, isDrying: false }], deck: 1 },
      { play: [{ card: clean, exerted: true }], deck: 1 },
    );
    expect(e2.asPlayerOne().challenge(princePhillipSwordsmanOfTheRealm, clean)).toBeSuccessfulCommand();
    expect(e2.asPlayerOne().isExerted(princePhillipSwordsmanOfTheRealm)).toBe(true);

    const drying = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: princePhillipSwordsmanOfTheRealm, isDrying: true }], deck: 1 },
      { play: [{ card: damaged, exerted: true, damage: 1 }], deck: 1 },
    );
    expect(drying.asPlayerOne().challenge(princePhillipSwordsmanOfTheRealm, damaged).success).toBe(false);
    const readyD = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: princePhillipSwordsmanOfTheRealm, isDrying: false }], deck: 1 },
      { play: [{ card: damaged, damage: 1 }], deck: 1 },
    );
    expect(readyD.asPlayerOne().challenge(princePhillipSwordsmanOfTheRealm, damaged).success).toBe(false);
  });

  it("Scar DADDY ISN'T HERE: banishing a character in a challenge on your turn -> may ready, can't quest; READY defender refused even with Rush", () => {
    const weak = ch("probe37d-scar-weak", { strength: 1, willpower: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [scarViciousCheater], deck: 1 },
      { play: [{ card: weak, exerted: true }], deck: 1 },
    );
    expect(e.asPlayerOne().challenge(scarViciousCheater, weak)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(weak)).toBe("discard");
    expect(e.asPlayerOne().resolvePendingByCard(scarViciousCheater, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(scarViciousCheater)).toBe(false);
    expect(e.hasRestriction(scarViciousCheater, "cant-quest")).toBe(true);

    const e2 = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [scarViciousCheater], deck: 1 },
      { play: [weak], deck: 1 },
    );
    expect(e2.asPlayerOne().challenge(scarViciousCheater, weak).success).toBe(false);
    expect(e2.asPlayerOne().getCardZone(weak)).toBe("play");
  });
});
