import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
  createMockLocation,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { singer } from "../../../helpers/abilities/singer";
import { singTogether } from "../../../helpers/abilities/singTogether";
import { secondStarToTheRight as secondStar004 } from "../../004/actions/061-second-star-to-the-right";
import { secondStarToTheRight as secondStar009 } from "../../009/actions/060-second-star-to-the-right";
import { recordPlayer } from "../../004/items/032-record-player";
import { atlanticaConcertHall as atlantica004 } from "../../004/locations/033-atlantica-concert-hall";
import { atlanticaConcertHall as atlantica009 } from "../../009/locations/034-atlantica-concert-hall";
import { elsaTheFifthSpirit } from "../../005/characters/048-elsa-the-fifth-spirit";
import { naveensUkulele } from "../../006/items/031-naveens-ukulele";
import { madamMimHummingbird } from "../../013/characters/086-madam-mim-hummingbird";
import { meilinLeeLeadVocalist } from "../../013/characters/007-meilin-lee-lead-vocalist";
import { miguelRiveraPromisingMusician } from "../../014/characters/010-miguel-rivera-promising-musician";

// CR 5.4.4.2 songs: exert a character with ink cost >= N to sing. CR 8.11.1/8.11.2 Singer N = cost N only to sing.
// CR 8.12.1/8.12.2 Sing Together N: one or more READY characters, total ink cost >= N. CR 8.12.3 each singer triggers "whenever this character sings".
// CR 1.7.5 / 5.1.1.11 a drying character can't exert for costs. CR 4.3.5 cost-paying effects don't change ink cost.
const song = (id: string, n: number, tog: boolean, abilities: any[] = []) =>
  createMockSong({
    id: "x9-" + id,
    name: "X9 " + id,
    cost: n,
    text: tog ? "Sing Together " + n + "." : "Test song.",
    abilities: [...(tog ? [singTogether(n)] : []), ...abilities],
  });
const ch = (id: string, cost: number, abilities: any[] = [], extra: any = {}) =>
  createMockCharacter({ id: "x9-" + id, name: extra.name ?? "X9 " + id, cost, abilities, ...extra });
const dry = (c: any, extra: any = {}) => ({ card: c, isDrying: false, ...extra });
const nobodyExerted = (t: any, ...cs: any[]) => cs.forEach((c) => expect(t.asPlayerOne().isExerted(c)).toBe(false));
const loreGain = (amount: number) => ({ type: "gain-lore", amount, target: "CONTROLLER" });

describe("case 1: Second Star to the Right with two cost-5 Elsas", () => {
  for (const [label, star] of [["004/061", secondStar004], ["009/060", secondStar009]] as const) {
    it(label + ": Elsa 5 + Elsa 5 sing Sing Together 10; both exert, song resolves (draw 5)", () => {
      const elsa2 = ch("elsa-b", 5); // second distinct cost-5 character (same-definition duplicates are tested separately)
      const t = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [star], play: [dry(elsaTheFifthSpirit), dry(elsa2)], inkwell: 0, deck: 8 },
        { deck: 3 },
      );
      // controls
      expect(star.cost).toBe(10);
      expect(elsaTheFifthSpirit.cost).toBe(5);
      expect(t.asPlayerOne().getAvailableInk("player_one")).toBe(0);
      expect(t.asPlayerOne().getCardZone(star)).toBe("hand");
      expect(t.asPlayerOne().isDrying(elsaTheFifthSpirit)).toBe(false);
      const handBefore = t.asPlayerOne().getZonesCardCount().hand;
      // one Elsa alone is not enough (5 < 10)
      expect(t.asPlayerOne().playSongTogether(star, [elsaTheFifthSpirit]).success).toBe(false);
      expect(t.asPlayerOne().getCardZone(star)).toBe("hand");
      nobodyExerted(t, elsaTheFifthSpirit, elsa2);
      // the real case
      const res = t.asPlayerOne().playSongTogether(star, [elsaTheFifthSpirit, elsa2]);
      expect(res).toBeSuccessfulCommand();
      expect(t.asPlayerOne().isExerted(elsaTheFifthSpirit)).toBe(true);
      expect(t.asPlayerOne().isExerted(elsa2)).toBe(true);
      const [pe] = t.asPlayerOne().getPendingEffects();
      expect(pe).toBeDefined();
      expect(t.asPlayerOne().resolveEffect(pe!.id, { targets: [PLAYER_ONE] })).toBeSuccessfulCommand();
      expect(t.asPlayerOne().getCardZone(star)).toBe("discard");
      expect(t.asPlayerOne().getZonesCardCount().hand).toBe(handBefore - 1 + 5);
    });
  }
  it("two COPIES of the same cost-5 Elsa (same definition twice) also work", () => {
    const elsa = ch("elsa-same", 5);
    const star = secondStar004;
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [star], play: [dry(elsa), dry(elsa)], inkwell: 0, deck: 8 },
      { deck: 3 },
    );
    const ids = t.getBoard().players[PLAYER_ONE].play as string[];
    expect(ids.length).toBe(2); // control: two instances
    expect(new Set(ids).size).toBe(2);
    expect(t.asPlayerOne().playSongTogether(star, ids)).toBeSuccessfulCommand();
    expect(ids.every((i) => t.asPlayerOne().isExerted(i))).toBe(true);
  });
  it("two real Elsa the Fifth Spirit copies (same definition) work", () => {
    const star = secondStar004;
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [star], play: [dry(elsaTheFifthSpirit), dry(elsaTheFifthSpirit)], inkwell: 0, deck: 8 },
      { deck: 3 },
    );
    const ids = t.getBoard().players[PLAYER_ONE].play as string[];
    expect(new Set(ids).size).toBe(2);
    expect(t.asPlayerOne().playSongTogether(star, ids)).toBeSuccessfulCommand();
  });
  it("the song is also a legal single-character sing only with cost >= 10 (control)", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [secondStar004], play: [dry(elsaTheFifthSpirit)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(secondStar004, elsaTheFifthSpirit).success).toBe(false);
  });
});

describe("case 2: three or more singers, one short", () => {
  const mk = () => {
    const a = ch("c2-a", 2), b = ch("c2-b", 2), c = ch("c2-c", 2), d = ch("c2-d", 1);
    const s = song("c2-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b), dry(c), dry(d)], inkwell: 0, deck: 3 });
    return { a, b, c, d, s, t };
  };
  it("2+2+2 = 6 meets Sing Together 6: all three exert, song to discard", () => {
    const { a, b, c, d, s, t } = mk();
    expect(t.asPlayerOne().getCardZone(s)).toBe("hand"); // control
    expect(t.asPlayerOne().playSongTogether(s, [a, b, c])).toBeSuccessfulCommand();
    [a, b, c].forEach((x) => expect(t.asPlayerOne().isExerted(x)).toBe(true));
    expect(t.asPlayerOne().isExerted(d)).toBe(false);
    expect(t.asPlayerOne().getCardZone(s)).toBe("discard");
  });
  it("2+2+1 = 5 is one short: refused, song stays in hand, nobody exerted", () => {
    const { a, b, c, d, s, t } = mk();
    expect(t.asPlayerOne().playSongTogether(s, [a, b, d]).success).toBe(false);
    expect(t.asPlayerOne().getCardZone(s)).toBe("hand");
    nobodyExerted(t, a, b, c, d);
    // control: same board, adding the missing point works afterwards (state was not corrupted)
    expect(t.asPlayerOne().playSongTogether(s, [a, b, c])).toBeSuccessfulCommand();
  });
  it("2+2+2+1 = 7 (more than needed) is accepted and exerts all four", () => {
    const { a, b, c, d, s, t } = mk();
    expect(t.asPlayerOne().playSongTogether(s, [a, b, c, d])).toBeSuccessfulCommand();
    [a, b, c, d].forEach((x) => expect(t.asPlayerOne().isExerted(x)).toBe(true));
  });
});

describe("case 3: illegal participants are refused with state unchanged", () => {
  const build = () => {
    const mine = ch("c3-mine", 3);
    const other = ch("c3-other", 3); // valid partner so the total is 6 whenever the tested participant has cost 3
    const exerted = ch("c3-exerted", 3);
    const drying = ch("c3-drying", 3);
    const opp = ch("c3-opp", 3);
    const item = createMockItem({ id: "x9-c3-item", name: "X9 item", cost: 3 });
    const loc = createMockLocation({ id: "x9-c3-loc", name: "X9 loc", cost: 3 });
    const s = song("c3-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [s], play: [dry(mine), dry(other), dry(exerted, { exerted: true }), { card: drying, isDrying: true }, item, loc], inkwell: 0, deck: 3 },
      { play: [dry(opp)], deck: 3 },
    );
    return { mine, other, exerted, drying, opp, item, loc, s, t };
  };
  it("controls: setup states are what the tests assume; mine+other (3+3) is legal", () => {
    const { mine, other, exerted, drying, opp, s, t } = build();
    expect(t.asPlayerOne().isExerted(exerted)).toBe(true);
    expect(t.asPlayerOne().isDrying(drying)).toBe(true);
    expect(t.asPlayerOne().isDrying(mine)).toBe(false);
    expect(t.findCardInstanceId(opp, "play", PLAYER_TWO)).toBeTruthy();
    expect(t.asPlayerOne().playSongTogether(s, [mine, other])).toBeSuccessfulCommand();
  });
  const cases: Array<[string, (c: ReturnType<typeof build>) => any[]]> = [
    ["an exerted singer", (c) => [c.mine, c.exerted]],
    ["a drying singer", (c) => [c.mine, c.drying]],
    ["the opponent's character", (c) => [c.mine, c.t.findCardInstanceId(c.opp, "play", PLAYER_TWO)]],
    ["the same character listed twice", (c) => [c.mine, c.mine]],
    ["an item as a singer", (c) => [c.mine, c.item]],
    ["a location as a singer", (c) => [c.mine, c.loc]],
  ];
  for (const [label, pick] of cases) {
    it(label + " is refused; song in hand, partner not exerted", () => {
      const c = build();
      const res = c.t.asPlayerOne().playSongTogether(c.s, pick(c));
      expect(res.success).toBe(false);
      expect(c.t.asPlayerOne().getCardZone(c.s)).toBe("hand");
      nobodyExerted(c.t, c.mine, c.other);
      expect(c.t.asPlayerOne().isExerted(c.drying)).toBe(false);
      expect(c.t.asPlayerOne().isExerted(c.item)).toBe(false);
    });
  }
  it("a single ready character with cost >= N alone IS legal (CR 8.12.2: one or more) - control for the duplicate case", () => {
    const big = ch("c3-big", 6);
    const s = song("c3-s2", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(big)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(s, [big])).toBeSuccessfulCommand();
  });
});

describe("case 4: a song without Sing Together", () => {
  it("cannot be played with playSongTogether by two characters (3+3 for a cost-5 song); solo singing by cost 5 works", () => {
    const a = ch("c4-a", 3), b = ch("c4-b", 3), big = ch("c4-big", 5);
    const s = song("c4-s", 5, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b), dry(big)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(s, a).success).toBe(false); // control: 3 < 5
    const res = t.asPlayerOne().playSongTogether(s, [a, b]);
    expect(res.success).toBe(false);
    expect(t.asPlayerOne().getCardZone(s)).toBe("hand");
    nobodyExerted(t, a, b);
    expect(t.asPlayerOne().singSong(s, big)).toBeSuccessfulCommand(); // control: song is playable at all
  });
  it("also refused when the song's own TEXT does not mention Sing Together but a lone character is >= N (playSongTogether([big]))", () => {
    const big = ch("c4-big2", 5);
    const s = song("c4-s2", 5, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(big)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(s, [big]).success).toBe(false);
    expect(t.asPlayerOne().getCardZone(s)).toBe("hand");
  });
});

describe("case 5: Singer N counts as N inside Sing Together", () => {
  it("Singer 5 (cost 1) + Singer 4 (cost 2) = 9: meets Sing Together 9, not 10", () => {
    const a = ch("c5-a", 1, [singer(5)]), b = ch("c5-b", 2, [singer(4)]);
    const s9 = song("c5-s9", 9, true), s10 = song("c5-s10", 10, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s9, s10], play: [dry(a), dry(b)], inkwell: 0, deck: 3 });
    expect(a.cost + b.cost).toBe(3); // control: printed costs alone would be 3
    expect(t.asPlayerOne().playSongTogether(s10, [a, b]).success).toBe(false);
    nobodyExerted(t, a, b);
    expect(t.asPlayerOne().playSongTogether(s9, [a, b])).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isExerted(a)).toBe(true);
    expect(t.asPlayerOne().isExerted(b)).toBe(true);
  });
  it("Meilin Lee - Lead Vocalist (Singer 3, cost 1, 'can't sing without Sing Together'): solo refused, joins Sing Together as 3", () => {
    const partner = ch("c5-p", 3);
    const solo = song("c5-solo", 3, false), tog = song("c5-tog", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [solo, tog], play: [dry(meilinLeeLeadVocalist), dry(partner)], inkwell: 0, deck: 3 });
    expect(meilinLeeLeadVocalist.cost).toBe(1);
    expect(t.asPlayerOne().singSong(solo, meilinLeeLeadVocalist).success).toBe(false);
    nobodyExerted(t, meilinLeeLeadVocalist);
    expect(t.asPlayerOne().playSongTogether(tog, [meilinLeeLeadVocalist, partner])).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isExerted(meilinLeeLeadVocalist)).toBe(true);
  });
});

describe("case 6: sing-cost modifiers (solo AND Sing Together)", () => {
  it("Naveen's Ukulele: +3 to the chosen character only, in Sing Together", () => {
    const a = ch("c6u-a", 1), b = ch("c6u-b", 2), c = ch("c6u-c", 1);
    const s = song("c6u-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [naveensUkulele, dry(a), dry(b), dry(c)], inkwell: 1, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(s, [a, b]).success).toBe(false); // control 1+2=3<6
    expect(t.asPlayerOne().activateAbility(naveensUkulele, { targets: [a] })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(naveensUkulele)).toBe("discard"); // control: ability paid (banished)
    expect(t.asPlayerOne().playSongTogether(s, [b, c]).success).toBe(false); // un-chosen characters not boosted: 2+1=3
    nobodyExerted(t, a, b, c);
    expect(t.asPlayerOne().playSongTogether(s, [a, b])).toBeSuccessfulCommand(); // 4+2 = 6
  });
  it("Naveen's Ukulele: +3 lasts only this turn (Sing Together refused next turn)", () => {
    const a = ch("c6u2-a", 1), b = ch("c6u2-b", 2);
    const s = song("c6u2-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [naveensUkulele, dry(a), dry(b)], inkwell: 1, deck: 4 }, { deck: 4 });
    expect(t.asPlayerOne().activateAbility(naveensUkulele, { targets: [a] })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(t.asPlayerOne().playSongTogether(s, [a, b]).success).toBe(false);
    expect(t.asPlayerOne().getCardZone(s)).toBe("hand");
  });
  const stitch = () => ch("c6r-stitch", 2, [], { name: "Stitch" });
  it("Record Player: your Stitch counts +1 for a solo sing (cost-3 song); non-Stitch and no-Record-Player do not", () => {
    const st = stitch(), lilo = ch("c6r-lilo", 2, [], { name: "Lilo" });
    const s = song("c6r-s", 3, false);
    const without = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(st)], inkwell: 0, deck: 3 });
    expect(without.asPlayerOne().singSong(s, st).success).toBe(false); // control: Stitch 2 < 3 without Record Player
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [recordPlayer, dry(st), dry(lilo)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(s, lilo).success).toBe(false); // Lilo not named Stitch
    nobodyExerted(t, lilo);
    expect(t.asPlayerOne().singSong(s, st)).toBeSuccessfulCommand();
  });
  it("Record Player inside Sing Together: Stitch 2+1 + Lilo 2 = 5 meets Sing Together 5; Lilo + Lilo-like (4) does not", () => {
    const st = stitch(), lilo = ch("c6r2-lilo", 2, [], { name: "Lilo" }), lilo2 = ch("c6r2-lilo2", 2, [], { name: "Lilo2" });
    const s = song("c6r2-s", 5, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [recordPlayer, dry(st), dry(lilo), dry(lilo2)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(s, [lilo, lilo2]).success).toBe(false);
    nobodyExerted(t, lilo, lilo2, st);
    expect(t.asPlayerOne().playSongTogether(s, [st, lilo])).toBeSuccessfulCommand();
  });
  it("Record Player owned by the OPPONENT does not boost my Stitch (text says 'Your characters')", () => {
    const st = stitch();
    const s = song("c6r3-s", 3, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(st)], inkwell: 0, deck: 3 }, { play: [recordPlayer], deck: 3 });
    expect(t.findCardInstanceId(recordPlayer, "play", PLAYER_TWO)).toBeTruthy(); // control
    expect(t.asPlayerOne().singSong(s, st).success).toBe(false);
  });
  for (const [label, loc] of [["004/033", atlantica004], ["009/034", atlantica009]] as const) {
    it("Atlantica Concert Hall " + label + ": +2 only for characters HERE, solo and in Sing Together", () => {
      const here = ch("c6a-here" + label, 2), away = ch("c6a-away" + label, 1);
      const solo = song("c6a-solo" + label, 4, false), tog = song("c6a-tog" + label, 4, true);
      const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [solo, tog], play: [loc, dry(here, { atLocation: loc }), dry(away)], inkwell: 0, deck: 3 });
      expect(t.asPlayerOne().getLocationId?.(here) ?? t.asPlayerOne().getCard(here).atLocationId).toBeTruthy(); // control: here is at the location
      expect(t.asPlayerOne().getCard(away).atLocationId).toBeFalsy();
      expect(t.asPlayerOne().singSong(solo, away).success).toBe(false); // away: 1 < 4
      // ST 4: here (2+2=4) alone suffices ; away (1) alone does not
      expect(t.asPlayerOne().playSongTogether(tog, [away]).success).toBe(false);
      nobodyExerted(t, here, away);
      expect(t.asPlayerOne().playSongTogether(tog, [here])).toBeSuccessfulCommand();
      expect(t.asPlayerOne().isExerted(here)).toBe(true);
      expect(t.asPlayerOne().isExerted(away)).toBe(false);
    });
    it("Atlantica " + label + ": a character here sings a cost-4 song solo (control for the solo path)", () => {
      const here = ch("c6a2-here" + label, 2);
      const solo = song("c6a2-solo" + label, 4, false);
      const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [solo], play: [loc, dry(here, { atLocation: loc })], inkwell: 0, deck: 3 });
      expect(t.asPlayerOne().singSong(solo, here)).toBeSuccessfulCommand();
    });
  }
  it("Madam Mim - Hummingbird (013/086) has NO sing-cost text (hand inkability only): cost 2 does not sing cost 3, singer-threshold is not in her abilities", () => {
    expect(JSON.stringify(madamMimHummingbird.abilities)).not.toContain("singer-threshold");
    expect(madamMimHummingbird.cost).toBe(2);
    const s = song("c6m-s", 3, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(madamMimHummingbird)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(s, madamMimHummingbird).success).toBe(false);
  });
});

describe("case 7: sing and play-song triggers", () => {
  const trig = (id: string, lore: number, cost = 3) =>
    ch(id, cost, [{ id: "x9-" + id + "-t", type: "triggered", trigger: { event: "sing", on: "SELF", timing: "whenever" }, effect: loreGain(lore) }]);
  it("Sing Together: each participating singer triggers once, non-participants and the opponent's trigger do not; 'whenever you play a song' fires once", () => {
    const m = miguelRiveraPromisingMusician; // +1
    const p2 = trig("c7-p2", 2); // participant, +2
    const bystander = trig("c7-by", 4); // ready, not participating, +4
    const watcher = ch("c7-watch", 1, [{ id: "x9-c7-w", type: "triggered", trigger: { event: "play", on: { cardType: "song", controller: "you" }, timing: "whenever" }, effect: loreGain(8) }]);
    const oppTrig = trig("c7-opp", 16);
    const s = song("c7-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [s], play: [dry(m), dry(p2), dry(bystander), dry(watcher)], inkwell: 0, deck: 4 },
      { play: [dry(oppTrig)], deck: 4 },
    );
    expect(t.getLore("player_one")).toBe(0);
    expect(t.getLore("player_two")).toBe(0);
    expect(t.asPlayerOne().playSongTogether(s, [m, p2])).toBeSuccessfulCommand();
    const bag = t.asPlayerOne().getBagEffects();
    expect(bag.length).toBe(3); // Miguel + p2 + watcher queued (CR 8.12.3); bystander and the opponent's card queue nothing
    expect(t.getLore("player_one")).toBe(0); // control: nothing resolved yet
    while (t.asPlayerOne().getBagEffects().length > 0) {
      expect(t.asPlayerOne().resolveBag(t.asPlayerOne().getBagEffects()[0]!.id)).toBeSuccessfulCommand();
    }
    expect(t.getLore("player_one")).toBe(1 + 2 + 8); // Miguel + p2 + watcher; NOT bystander (4); watcher once (8, not 16)
    expect(t.getLore("player_two")).toBe(0);
  });
  it("solo sing: only the singer triggers", () => {
    const m = miguelRiveraPromisingMusician;
    const other = trig("c7s-o", 4);
    const s = song("c7s-s", 3, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(m), dry(other)], inkwell: 0, deck: 4 });
    expect(t.asPlayerOne().singSong(s, m)).toBeSuccessfulCommand();
    expect(t.getLore("player_one")).toBe(1);
  });
  it("paying ink (no singing) triggers 'sings' for nobody but still triggers 'whenever you play a song'", () => {
    const m = miguelRiveraPromisingMusician;
    const watcher = ch("c7i-w", 1, [{ id: "x9-c7i-w", type: "triggered", trigger: { event: "play", on: { cardType: "song", controller: "you" }, timing: "whenever" }, effect: loreGain(8) }]);
    const s = song("c7i-s", 3, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(m), dry(watcher)], inkwell: 3, deck: 4 });
    expect(t.asPlayerOne().playCard(s)).toBeSuccessfulCommand();
    expect(t.getLore("player_one")).toBe(8);
  });
});

describe("case 8: planner / legal moves", () => {
  const singTogetherCands = (t: any, songDef: any) => {
    const sid = t.asPlayerOne().getCard(songDef).id;
    return t.asPlayerOne().enumerateAutomatedActions().candidates.filter((c: any) => c.family === "playCard" && c.cardId === sid && typeof c.cost === "object" && c.cost.cost === "singTogether");
  };
  it("enough ready singers: a singTogether candidate listing exactly the two singers is offered", () => {
    const a = ch("c8-a", 3), b = ch("c8-b", 3);
    const s = song("c8-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b)], inkwell: 0, deck: 3 });
    const ids = [t.findCardInstanceId(a, "play", PLAYER_ONE), t.findCardInstanceId(b, "play", PLAYER_ONE)].sort();
    const c = singTogetherCands(t, s);
    expect(c.length).toBeGreaterThan(0);
    expect(c.some((x: any) => [...x.cost.singers].sort().join() === ids.join())).toBe(true);
    // controls: each of them alone cannot sing it solo, so no 'sing' candidates exist
    const sid = t.asPlayerOne().getCard(s).id;
    expect(t.asPlayerOne().enumerateAutomatedActions().candidates.some((x: any) => x.cardId === sid && typeof x.cost === "object" && x.cost.cost === "sing")).toBe(false);
  });
  it("same through the server entry point (enumerateAutomatedActionsForCurrentActor)", () => {
    const a = ch("c8s-a", 3), b = ch("c8s-b", 3);
    const s = song("c8s-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b)], inkwell: 0, deck: 3 });
    const sid = t.asPlayerOne().getCard(s).id;
    const res = t.asServer().enumerateAutomatedActionsForCurrentActor();
    expect(res.candidates.some((x: any) => x.family === "playCard" && x.cardId === sid && typeof x.cost === "object" && x.cost.cost === "singTogether")).toBe(true);
  });
  it("exactly-enough singers where one is drying: NO singTogether candidate (and the engine refuses the move)", () => {
    const a = ch("c8d-a", 3), b = ch("c8d-b", 3);
    const s = song("c8d-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), { card: b, isDrying: true }], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().isDrying(b)).toBe(true); // control
    expect(singTogetherCands(t, s).length).toBe(0);
    expect(t.asPlayerOne().playSongTogether(s, [a, b]).success).toBe(false);
  });
  it("three singers 2+2+2 for Sing Together 6, one drying: no candidate; all ready: a 3-singer candidate", () => {
    const a = ch("c83-a", 2), b = ch("c83-b", 2), c = ch("c83-c", 2);
    const s = song("c83-s", 6, true);
    const bad = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b), { card: c, isDrying: true }], inkwell: 0, deck: 3 });
    expect(singTogetherCands(bad, s).length).toBe(0);
    const good = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b), dry(c)], inkwell: 0, deck: 3 });
    expect(singTogetherCands(good, s).some((x: any) => x.cost.singers.length === 3)).toBe(true);
  });
  it("an exerted singer is likewise not offered", () => {
    const a = ch("c8e-a", 3), b = ch("c8e-b", 3);
    const s = song("c8e-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [dry(a), dry(b, { exerted: true })], inkwell: 0, deck: 3 });
    expect(singTogetherCands(t, s).length).toBe(0);
  });
  it("planner agrees with the engine when Naveen's Ukulele (this-turn +3) makes a Sing Together total reach the threshold", () => {
    const a = ch("c8u-a", 1), b = ch("c8u-b", 2);
    const s = song("c8u-s", 6, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [naveensUkulele, dry(a), dry(b)], inkwell: 1, deck: 3 });
    expect(singTogetherCands(t, s).length).toBe(0); // control: 1+2 < 6 before the boost
    expect(t.asPlayerOne().activateAbility(naveensUkulele, { targets: [a] })).toBeSuccessfulCommand();
    const engineSays = t.asPlayerOne().canPlayCard(s, { cost: { cost: "singTogether", singers: [t.findCardInstanceId(a, "play", PLAYER_ONE), t.findCardInstanceId(b, "play", PLAYER_ONE)] } } as any);
    expect(engineSays).toBe(true); // engine: 4+2 = 6
    const dump = JSON.stringify(t.asPlayerOne().enumerateAutomatedActions().candidates.filter((x: any) => x.family === "playCard"));
    expect(singTogetherCands(t, s).length, dump).toBeGreaterThan(0); // planner must offer it too
  });
  it("planner offers the SOLO sing for a Ukulele-boosted singer", () => {
    const a = ch("c8u2-a", 1);
    const s = song("c8u2-s", 4, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [naveensUkulele, dry(a)], inkwell: 1, deck: 3 });
    expect(t.asPlayerOne().activateAbility(naveensUkulele, { targets: [a] })).toBeSuccessfulCommand();
    const sid = t.asPlayerOne().getCard(s).id;
    const aid = t.findCardInstanceId(a, "play", PLAYER_ONE);
    expect(t.asPlayerOne().canPlayCard(s, { cost: { cost: "sing", singer: aid } } as any)).toBe(true);
    expect(t.asPlayerOne().enumerateAutomatedActions().candidates.some((x: any) => x.cardId === sid && typeof x.cost === "object" && x.cost.cost === "sing" && x.cost.singer === aid)).toBe(true);
  });
  it("planner honours Atlantica (static +2 for characters here) in Sing Together", () => {
    const here = ch("c8a-here", 2), away = ch("c8a-away", 1);
    const s = song("c8a-s", 4, true);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [atlantica004, dry(here, { atLocation: atlantica004 }), dry(away)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(s, [away]).success).toBe(false); // control: away alone is 1
    expect(t.asPlayerOne().canPlayCard(s, { cost: { cost: "singTogether", singers: [t.findCardInstanceId(here, "play", PLAYER_ONE)] } } as any)).toBe(true); // engine: here 2+2 = 4
    const dump = JSON.stringify(t.asPlayerOne().enumerateAutomatedActions().candidates.filter((x: any) => x.family === "playCard"));
    expect(singTogetherCands(t, s).some((x: any) => x.cost.singers.length === 1 && x.cost.singers[0] === t.findCardInstanceId(here, "play", PLAYER_ONE)), dump).toBe(true);
  });
});

describe("case 9: a shifted character sings with the shifted card's cost", () => {
  const base = ch("c9-base", 2, [], { name: "X9 Shifty" });
  const shifter = createMockCharacter({
    id: "x9-c9-shifter", name: "X9 Shifty", version: "Big", cost: 5,
    abilities: [{ id: "x9-c9-shift", keyword: "Shift", type: "keyword", shiftTarget: "X9 Shifty", cost: { ink: 1 }, text: "Shift 1" } as any],
  });
  const shiftOnto = (t: any) => t.asPlayerOne().playCard(shifter, { cost: { cost: "shift", shiftTarget: t.findCardInstanceId(base, "play", PLAYER_ONE) } as any });
  it("dry base shifted: shifter (cost 5) solo-sings a cost-5 song, the unshifted base (2) could not; Sing Together uses 5", () => {
    const s5 = song("c9-s5", 5, false), st5 = song("c9-st5", 5, true);
    const ctl = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s5], play: [dry(base)], inkwell: 1, deck: 3 });
    expect(ctl.asPlayerOne().singSong(s5, base).success).toBe(false); // control: base cost 2 < 5
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [shifter, s5], play: [dry(base)], inkwell: 1, deck: 3 });
    expect(shiftOnto(t)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(shifter)).toBe("play");
    expect(t.asPlayerOne().isDrying(shifter)).toBe(false); // CR 8.10.4 inherited dry
    expect(t.asPlayerOne().singSong(s5, shifter)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isExerted(shifter)).toBe(true);
    const t2 = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [shifter, st5], play: [dry(base)], inkwell: 1, deck: 3 });
    expect(shiftOnto(t2)).toBeSuccessfulCommand();
    expect(t2.asPlayerOne().playSongTogether(st5, [shifter])).toBeSuccessfulCommand();
  });
  it("shifted onto a DRYING base: the shifter is drying (CR 8.10.4/8.10.5) and cannot sing", () => {
    const s5 = song("c9d-s5", 5, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [shifter, s5], play: [{ card: base, isDrying: true }], inkwell: 1, deck: 3 });
    expect(shiftOnto(t)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isDrying(shifter)).toBe(true);
    expect(t.asPlayerOne().singSong(s5, shifter).success).toBe(false);
    expect(t.asPlayerOne().isExerted(shifter)).toBe(false);
  });
});

describe("case 8b: UI move options / disabled reason and planner agree with the engine on modifiers", () => {
  const stitch = () => ch("c8b-stitch", 2, [], { name: "Stitch" });
  it("Record Player: planner offers the solo sing for Stitch (cost 2 + 1) on a cost-3 song, as the engine accepts it", () => {
    const st = stitch();
    const s = song("c8b-rp", 3, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [recordPlayer, dry(st)], inkwell: 0, deck: 3 });
    const stId = t.findCardInstanceId(st, "play", PLAYER_ONE);
    expect(t.asPlayerOne().canPlayCard(s, { cost: { cost: "sing", singer: stId } } as any)).toBe(true); // engine
    const sid = t.asPlayerOne().getCard(s).id;
    const dump = JSON.stringify(t.asPlayerOne().enumerateAutomatedActions().candidates.filter((x: any) => x.family === "playCard"));
    expect(t.asPlayerOne().enumerateAutomatedActions().candidates.some((x: any) => x.cardId === sid && typeof x.cost === "object" && x.cost.cost === "sing" && x.cost.singer === stId), dump).toBe(true);
  });
  it("Atlantica: solo singer here (2+2) on a cost-4 song: engine accepts; planner offers it", () => {
    const here = ch("c8b-here", 2);
    const s = song("c8b-atl", 4, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [atlantica004, dry(here, { atLocation: atlantica004 })], inkwell: 0, deck: 3 });
    const hid = t.findCardInstanceId(here, "play", PLAYER_ONE);
    expect(t.asPlayerOne().canPlayCard(s, { cost: { cost: "sing", singer: hid } } as any)).toBe(true);
    const sid = t.asPlayerOne().getCard(s).id;
    const dump = JSON.stringify(t.asPlayerOne().enumerateAutomatedActions().candidates.filter((x: any) => x.family === "playCard"));
    expect(t.asPlayerOne().enumerateAutomatedActions().candidates.some((x: any) => x.cardId === sid && typeof x.cost === "object" && x.cost.cost === "sing" && x.cost.singer === hid), dump).toBe(true);
  });
  it("Atlantica: UI play-CTA reason is null (playable) when the only singer is boosted by the location", () => {
    const here = ch("c8b2-here", 2);
    const s = song("c8b2-atl", 4, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [atlantica004, dry(here, { atLocation: atlantica004 })], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().getPlayCardDisabledReason(s)).toBeNull();
  });
  it("Ukulele: UI play-CTA reason is null once the only singer is boosted", () => {
    const a = ch("c8b3-a", 1);
    const s = song("c8b3-s", 4, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [naveensUkulele, dry(a)], inkwell: 1, deck: 3 });
    expect(JSON.stringify(t.asPlayerOne().getPlayCardDisabledReason(s))).toContain("SONG_NO_SINGER"); // control: not playable before
    expect(t.asPlayerOne().activateAbility(naveensUkulele, { targets: [a] })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getPlayCardDisabledReason(s)).toBeNull();
  });
  it("Atlantica: playCard(song) with no explicit cost auto-selects the boosted singer", () => {
    const here = ch("c8b4-here", 2);
    const s = song("c8b4-s", 4, false);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s], play: [atlantica004, dry(here, { atLocation: atlantica004 })], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playCard(s)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isExerted(here)).toBe(true);
  });
});

describe("case 1b: Second Star with two Elsas through the UI move-option and planner paths (the 'no card's available' report)", () => {
  for (const [label, star] of [["004/061", secondStar004], ["009/060", secondStar009]] as const) {
    it(label + ": Play CTA is enabled and the planner offers singTogether [Elsa, Elsa]", () => {
      const elsa2 = ch("elsa-ui-" + label, 5);
      const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [star], play: [dry(elsaTheFifthSpirit), dry(elsa2)], inkwell: 0, deck: 8 }, { deck: 3 });
      expect(t.asPlayerOne().getPlayCardDisabledReason(star)).toBeNull();
      const sid = t.asPlayerOne().getCard(star).id;
      const ids = [t.findCardInstanceId(elsaTheFifthSpirit, "play", PLAYER_ONE), t.findCardInstanceId(elsa2, "play", PLAYER_ONE)].sort();
      const cands = t.asPlayerOne().enumerateAutomatedActions().candidates.filter((x: any) => x.cardId === sid && typeof x.cost === "object" && x.cost.cost === "singTogether");
      expect(cands.some((x: any) => [...x.cost.singers].sort().join() === ids.join()), JSON.stringify(cands)).toBe(true);
      // control: with only ONE Elsa the CTA is disabled and no candidate exists
      const one = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [star], play: [dry(elsaTheFifthSpirit)], inkwell: 0, deck: 8 }, { deck: 3 });
      expect(one.asPlayerOne().getPlayCardDisabledReason(star)).not.toBeNull();
    });
  }
});
