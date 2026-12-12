import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockSong } from "@tcg/lorcana-engine/testing";
import { dragonFire } from "../001/actions/130-dragon-fire";
import { flotsamUrsulasBaby } from "../004/characters/043-flotsam-ursulas-baby";
import { helgaSinclairVengefulPartner } from "../003/characters/075-helga-sinclair-vengeful-partner";
import { jafarNewlyCrowned } from "../007/characters/051-jafar-newly-crowned";
import { kuzcosPalaceHomeOfTheEmperor } from "../003/locations/102-kuzcos-palace-home-of-the-emperor";
import { shenziScarsAccomplice } from "../005/characters/070-shenzi-scars-accomplice";
import { ernestoDeLaCruzRuthlessMusician } from "../014/characters/120-ernesto-de-la-cruz-ruthless-musician";
import { isabelaMadrigalInTheMoment } from "../007/characters/025-isabela-madrigal-in-the-moment";
import { powerlineWorldsGreatestRockStar } from "../009/characters/110-powerline-worlds-greatest-rock-star";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id: "p5-" + id, name: extra.name ?? "P5 " + id, cost: 2, strength: 1, willpower: 3, lore: 1, ...extra });
const killer = ch("killer", { strength: 6, willpower: 6 });

function drainP1(e: LorcanaMultiplayerTestEngine, opts: Record<string, unknown> = {}) {
  for (let i = 0; i < 6; i++) {
    const p1 = e.asPlayerOne();
    if (p1.getPendingEffects().length === 0 && p1.getBagCount() === 0) break;
    const r = p1.resolveNextPending(opts);
    if (!r.success) p1.resolveNextBag(opts);
  }
}

describe("Flotsam - Ursula's Baby", () => {
  it("QUICK ESCAPE: banished in a challenge (defending) -> returns to hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: flotsamUrsulasBaby, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: killer, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(killer, flotsamUrsulasBaby)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(flotsamUrsulasBaby)).toBe("hand");
  });
  it("QUICK ESCAPE: banished outside a challenge (Dragon Fire) -> does NOT return (goes to discard)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: flotsamUrsulasBaby, isDrying: false }], deck: 4 },
      { hand: [dragonFire], inkwell: dragonFire.cost, deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(dragonFire)).toBeSuccessfulCommand();
    e.asPlayerTwo().resolvePendingByCard(dragonFire, { targets: [flotsamUrsulasBaby] });
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(flotsamUrsulasBaby)).toBe("discard");
  });
  it("OMINOUS PAIR: your character named Jetsam banished in a challenge -> Jetsam returns to hand", () => {
    const jetsam = ch("jetsam", { name: "Jetsam", strength: 1, willpower: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [flotsamUrsulasBaby, { card: jetsam, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: killer, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(killer, jetsam)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(jetsam)).toBe("hand");
  });
  it("OMINOUS PAIR: a character NOT named Jetsam is not returned", () => {
    const other = ch("notjetsam", { strength: 1, willpower: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [flotsamUrsulasBaby, { card: other, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: killer, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(killer, other)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(other)).toBe("discard");
  });
});

describe("Helga Sinclair - Vengeful Partner / NOTHING PERSONAL: when challenged and banished, banish the challenging character", () => {
  it("challenged and banished -> attacker is banished", () => {
    const attacker = ch("att", { strength: 2, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: helgaSinclairVengefulPartner, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: attacker, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, helgaSinclairVengefulPartner)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(helgaSinclairVengefulPartner)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(attacker)).toBe("discard");
  });
  it("challenged but NOT banished (attacker has 0 strength) -> attacker is not banished", () => {
    const soft = ch("soft", { strength: 0, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: helgaSinclairVengefulPartner, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: soft, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(soft, helgaSinclairVengefulPartner)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(helgaSinclairVengefulPartner)).toBe("play");
    expect(e.asPlayerTwo().getCardZone(soft)).toBe("play");
  });
  it("Helga attacks and is banished (she is the challenger) -> the defender is NOT banished", () => {
    const defender = ch("def", { strength: 5, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: helgaSinclairVengefulPartner, isDrying: false }], deck: 4 },
      { play: [{ card: defender, exerted: true, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().challenge(helgaSinclairVengefulPartner, defender)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(helgaSinclairVengefulPartner)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(defender)).toBe("play");
  });
});

describe("Kuzco's Palace - Home of the Emperor / CITY WALLS: whenever a character is challenged and banished while here, banish the challenging character", () => {
  it("defender at the location banished -> challenger banished", () => {
    const guard = ch("guard", { strength: 1, willpower: 1 });
    const attacker = ch("att2", { strength: 3, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [kuzcosPalaceHomeOfTheEmperor, { card: guard, atLocation: kuzcosPalaceHomeOfTheEmperor, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: attacker, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, guard)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(guard)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(attacker)).toBe("discard");
  });
  it("defender NOT at the location banished -> challenger survives", () => {
    const guard = ch("guard2", { strength: 1, willpower: 1 });
    const attacker = ch("att3", { strength: 3, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [kuzcosPalaceHomeOfTheEmperor, { card: guard, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: attacker, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, guard)).toBeSuccessfulCommand();
    drainP1(e);
    expect(e.asPlayerOne().getCardZone(guard)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(attacker)).toBe("play");
  });
});

describe("Shenzi - Scar's Accomplice / EASY PICKINGS: while challenging a damaged character, +2 S", () => {
  it("defender damaged: Shenzi deals 4 (2+2): wp5 defender with 1 damage is banished", () => {
    const def = ch("def5", { strength: 1, willpower: 5 });
    const poker = ch("poker", { strength: 1, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: shenziScarsAccomplice, isDrying: false }, { card: poker, isDrying: false }], deck: 4 },
      { play: [{ card: def, exerted: true, isDrying: false }], deck: 4 },
    );
    // damage the defender through a real challenge first (1 damage)
    expect(e.asPlayerOne().challenge(poker, def)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getDamage(def)).toBe(1);
    expect(e.asPlayerOne().challenge(shenziScarsAccomplice, def)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(def)).toBe("discard");
  });
  it("defender undamaged: Shenzi deals only 2: wp4 defender survives", () => {
    const def = ch("def4", { strength: 1, willpower: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: shenziScarsAccomplice, isDrying: false }], deck: 4 },
      { play: [{ card: def, exerted: true, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().challenge(shenziScarsAccomplice, def)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(def)).toBe("play");
    expect(e.asPlayerTwo().getDamage(def)).toBe(shenziScarsAccomplice.strength);
  });
});

describe("Jafar - Newly Crowned / THIS IS NOT DONE YET: during an opponent's turn, whenever one of your Illusion characters is banished, you may return that card to your hand", () => {
  const illusion = (id: string) => ch(id, { classifications: ["Storyborn", "Illusion"] as never, strength: 1, willpower: 2 });
  it("opponent's turn, Illusion banished -> may return to hand", () => {
    const ill = illusion("ill1");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [jafarNewlyCrowned, { card: ill, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: killer, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(killer, ill)).toBeSuccessfulCommand();
    drainP1(e, { resolveOptional: true });
    expect(e.asPlayerOne().getCardZone(ill)).toBe("hand");
  });
  it("my own turn, Illusion banished -> no return (discard)", () => {
    const ill = illusion("ill2");
    const tough = ch("tough", { strength: 5, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [jafarNewlyCrowned, { card: ill, isDrying: false }], deck: 4 },
      { play: [{ card: tough, exerted: true, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().challenge(ill, tough)).toBeSuccessfulCommand();
    drainP1(e, { resolveOptional: true });
    expect(e.asPlayerOne().getCardZone(ill)).toBe("discard");
  });
  it("opponent's turn, non-Illusion banished -> no return", () => {
    const plain = ch("plain1", { strength: 1, willpower: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [jafarNewlyCrowned, { card: plain, exerted: true, isDrying: false }], deck: 4 },
      { play: [{ card: killer, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(killer, plain)).toBeSuccessfulCommand();
    drainP1(e, { resolveOptional: true });
    expect(e.asPlayerOne().getCardZone(plain)).toBe("discard");
  });
});

describe("Ernesto de la Cruz - Ruthless Musician / WHATEVER IT TAKES: when you play this, you may banish chosen character with Singer", () => {
  it("banishes a chosen character that has Singer (opposing)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [ernestoDeLaCruzRuthlessMusician], inkwell: ernestoDeLaCruzRuthlessMusician.cost, deck: 4 },
      { play: [powerlineWorldsGreatestRockStar], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(ernestoDeLaCruzRuthlessMusician)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(ernestoDeLaCruzRuthlessMusician, { resolveOptional: true, targets: [powerlineWorldsGreatestRockStar] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(powerlineWorldsGreatestRockStar)).toBe("discard");
  });
  it("a character without Singer is not a legal target", () => {
    const plain = ch("plainsinger");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [ernestoDeLaCruzRuthlessMusician], inkwell: ernestoDeLaCruzRuthlessMusician.cost, deck: 4 },
      { play: [plain], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(ernestoDeLaCruzRuthlessMusician)).toBeSuccessfulCommand();
    e.asPlayerOne().resolvePendingByCard(ernestoDeLaCruzRuthlessMusician, { resolveOptional: true, targets: [plain] });
    expect(e.asPlayerTwo().getCardZone(plain)).toBe("play");
  });
});

describe("Isabela Madrigal - In the Moment / I'M TIRED OF PERFECT: whenever one of your characters sings a song, this character can't be challenged until the start of your next turn", () => {
  const song = createMockSong({ id: "p5-song1", name: "P5 Song", cost: 1, text: "Nothing." });
  const singer = ch("singer", { cost: 3 });
  const attacker = ch("att7", { strength: 2, willpower: 4 });
  it("after one of my characters sings, Isabela can't be challenged on the opponent's turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [song], play: [{ card: isabelaMadrigalInTheMoment, exerted: true, isDrying: false }, { card: singer, isDrying: false }], deck: 4 },
      { play: [{ card: attacker, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().singSong(song, singer)).toBeSuccessfulCommand();
    drainP1(e, { resolveOptional: true });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().canChallenge(attacker, isabelaMadrigalInTheMoment)).toBe(false);
  });
  it("control: no song sung -> Isabela (exerted) can be challenged", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: isabelaMadrigalInTheMoment, exerted: true, isDrying: false }, singer], deck: 4 },
      { play: [{ card: attacker, isDrying: false }], deck: 4 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().canChallenge(attacker, isabelaMadrigalInTheMoment)).toBe(true);
  });
});

describe("Powerline - World's Greatest Rock Star / Singer 9", () => {
  const song9 = createMockSong({ id: "p5-song9", name: "P5 Song 9", cost: 9, text: "Nothing." });
  const song10 = createMockSong({ id: "p5-song10", name: "P5 Song 10", cost: 10, text: "Nothing." });
  it("can sing a cost-9 song", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [song9],
      play: [{ card: powerlineWorldsGreatestRockStar, isDrying: false }],
      deck: 4,
    });
    expect(e.asPlayerOne().singSong(song9, powerlineWorldsGreatestRockStar)).toBeSuccessfulCommand();
  });
  it("cannot sing a cost-10 song alone", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [song10],
      play: [{ card: powerlineWorldsGreatestRockStar, isDrying: false }],
      deck: 4,
    });
    expect(e.asPlayerOne().singSong(song10, powerlineWorldsGreatestRockStar)).not.toBeSuccessfulCommand();
  });
});
