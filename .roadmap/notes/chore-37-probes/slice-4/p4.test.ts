import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockSong } from "@tcg/lorcana-engine/testing";
import { PLAYER_ONE, PLAYER_TWO, mc, mi, ml, settle } from "./h";
import { mickeyMouseBraveLittlePrinceIconic } from "../009/characters/242-mickey-mouse-brave-little-prince-iconic";
import { omnidroidV10 } from "../012/characters/190-omnidroid-v10";
import { aladdinBraveRescuer } from "../004/characters/171-aladdin-brave-rescuer";
import { diabloDevotedHerald } from "../004/characters/070-diablo-devoted-herald";
import { liShangValorousGeneral } from "../004/characters/112-li-shang-valorous-general";
import { olafCarrotEnthusiast } from "../004/characters/149-olaf-carrot-enthusiast";
import { ursulaEricsBride } from "../004/characters/024-ursula-erics-bride";
import { demonaImperiousSpellcaster } from "../014/characters/056-demona-imperious-spellcaster";
import { hadesLookingForADeal } from "../010/characters/056-hades-looking-for-a-deal";
import { unPocoLoco } from "../014/actions/063-un-poco-loco";

const act = (name: string) => createMockAction({ id: `p37-act-${name}`, name, cost: 1, abilities: [] });
const sng = (name: string) => createMockSong({ id: `p37-song-${name}`, name, cost: 1, text: "", abilities: [] });

describe("p4 conditions", () => {
  describe("Mickey Mouse CROWNING ACHIEVEMENT (+3 S, +3 W, +3 L while a card is under him)", () => {
    const mk = (under: boolean) =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        play: [under ? { card: mickeyMouseBraveLittlePrinceIconic, cardsUnder: [mc("Under", 1)], isDrying: false } : { card: mickeyMouseBraveLittlePrinceIconic, isDrying: false }],
        deck: 3,
      });
    const stat = (e: any, k: "str" | "wil" | "lore") =>
      k === "str"
        ? e.asPlayerOne().getDerivedStrengthForCard(mickeyMouseBraveLittlePrinceIconic)
        : k === "wil"
          ? e.asPlayerOne().getDerivedWillpowerForCard(mickeyMouseBraveLittlePrinceIconic)
          : e.asPlayerOne().getCardLore(mickeyMouseBraveLittlePrinceIconic);
    const base = { str: mickeyMouseBraveLittlePrinceIconic.strength, wil: mickeyMouseBraveLittlePrinceIconic.willpower, lore: mickeyMouseBraveLittlePrinceIconic.lore };
    for (const [key, k] of [
      ["MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT", "str"],
      ["MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT@9-242", "str"],
      ["MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT#2", "wil"],
      ["MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT#2@9-242", "wil"],
      ["MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT#3", "lore"],
      ["MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT#3@9-242", "lore"],
    ] as const) {
      it(`${key}: +3 ${k} with a card under, base without`, () => {
        expect(stat(mk(false), k)).toBe(base[k]);
        expect(stat(mk(true), k)).toBe(base[k] + 3);
      });
    }
    it("MICKEYMOUSEBRAVELITTLEPRINCE|CROWNINGACHIEVEMENT: a real Shift puts a card under him and applies the bonus", () => {
      const mickey = mc("Mickey Mouse", 3);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mickeyMouseBraveLittlePrinceIconic],
        play: [{ card: mickey, isDrying: false }],
        inkwell: 5,
        deck: 3,
      });
      expect(
        e.asPlayerOne().playCard(mickeyMouseBraveLittlePrinceIconic, {
          cost: { cost: "shift", shiftTarget: e.findCardInstanceId(mickey, "play", PLAYER_ONE) },
        }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getDerivedStrengthForCard(mickeyMouseBraveLittlePrinceIconic)).toBe(base.str + 3);
      expect(e.asPlayerOne().getCardLore(mickeyMouseBraveLittlePrinceIconic)).toBe(base.lore + 3);
    });
  });

  it("OMNIDROIDV10|ELECTROARMOR: Resist +2 only while a card is under it", () => {
    const mk = (under: boolean) =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        play: [under ? { card: omnidroidV10, cardsUnder: [mc("Under", 1)], isDrying: false } : { card: omnidroidV10, isDrying: false }],
        deck: 3,
      });
    expect(mk(true).asPlayerOne().getKeywordValue(omnidroidV10, "Resist")).toBe(2);
    expect(mk(false).asPlayerOne().getKeywordValue(omnidroidV10, "Resist") ?? 0).toBe(0);
  });
});

describe("p4 shift by discarding a card of a type", () => {
  type C = [string, any, string, string, () => any, () => any];
  const cases: C[] = [
    ["ALADDINBRAVERESCUER|keyword:Shift", aladdinBraveRescuer, "Aladdin", "location", () => ml("Spare Location", 2), () => mc("Spare Character", 2)],
    ["DIABLODEVOTEDHERALD|keyword:Shift", diabloDevotedHerald, "Diablo", "action", () => act("Spare Action"), () => mc("Spare Character", 2)],
    ["LISHANGVALOROUSGENERAL|keyword:Shift", liShangValorousGeneral, "Li Shang", "character", () => mc("Spare Character", 2), () => mi("Spare Item", 2)],
    ["OLAFCARROTENTHUSIAST|keyword:Shift", olafCarrotEnthusiast, "Olaf", "item", () => mi("Spare Item", 2), () => mc("Spare Character", 2)],
    ["URSULAERICSBRIDE|keyword:Shift", ursulaEricsBride, "Ursula", "song", () => sng("Spare Song"), () => mc("Spare Character", 2)],
  ];
  for (const [key, card, base, type, right, wrong] of cases) {
    it(`${key}: shift by discarding a ${type} card`, () => {
      const target = mc(base, 2);
      const d = right();
      const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [card, d], play: [{ card: target, isDrying: false }], inkwell: 0, deck: 3 });
      const r = e.asPlayerOne().playCard(card, {
        cost: {
          cost: "shift",
          shiftTarget: e.findCardInstanceId(target, "play", PLAYER_ONE),
          discardCards: [e.findCardInstanceId(d, "hand", PLAYER_ONE)],
        },
      });
      expect(r).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(card)).toBe("play");
      expect(e.asPlayerOne().getCardZone(d)).toBe("discard");
    });
    it(`${key}: a card that is not a ${type} card can't pay the shift`, () => {
      const target = mc(base, 2);
      const d = wrong();
      const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [card, d], play: [{ card: target, isDrying: false }], inkwell: 0, deck: 3 });
      const r = e.asPlayerOne().playCard(card, {
        cost: {
          cost: "shift",
          shiftTarget: e.findCardInstanceId(target, "play", PLAYER_ONE),
          discardCards: [e.findCardInstanceId(d, "hand", PLAYER_ONE)],
        },
      });
      expect(r.success).toBe(false);
      expect(e.asPlayerOne().getCardZone(card)).toBe("hand");
    });
  }

  describe("Demona IMPETUS IMPROVISUS", () => {
    const mk = () => {
      const g = mc("Gargoyle Friend", 2, { classifications: ["Storyborn", "Gargoyle"] });
      const d = mc("Discard Me", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [d],
        play: [{ card: demonaImperiousSpellcaster, isDrying: false }, g],
        deck: 3,
      });
      return { e, g, d };
    };
    it("DEMONAIMPERIOUSSPELLCASTER|IMPETUSIMPROVISUS: discard a card, chosen Gargoyle gains Rush and Evasive", () => {
      const { e, g, d } = mk();
      expect(
        e.asPlayerOne().activateAbility(demonaImperiousSpellcaster, { targets: [g], costs: { discardCards: [d] } }),
      ).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [g] });
      expect(e.asPlayerOne().getCardZone(d)).toBe("discard");
      expect(e.asPlayerOne().hasKeyword(g, "Rush")).toBe(true);
      expect(e.asPlayerOne().hasKeyword(g, "Evasive")).toBe(true);
    });
    it("DEMONAIMPERIOUSSPELLCASTER|IMPETUSIMPROVISUS: can't be activated without a card to discard", () => {
      const g = mc("Gargoyle Friend", 2, { classifications: ["Storyborn", "Gargoyle"] });
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: 0,
        play: [{ card: demonaImperiousSpellcaster, isDrying: false }, g],
        deck: 3,
      });
      expect(e.asPlayerOne().activateAbility(demonaImperiousSpellcaster, { targets: [g] }).success).toBe(false);
      expect(e.asPlayerOne().hasKeyword(g, "Rush")).toBe(false);
    });
  });
});

describe("p4 select-target", () => {
  describe("Hades WHAT D'YA SAY?", () => {
    const mk = () => {
      const victim = mc("Victim", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [hadesLookingForADeal], inkwell: hadesLookingForADeal.cost, deck: 5 },
        { play: [victim], deck: 3 },
      );
      return { e, victim };
    };
    for (const key of ["HADESLOOKINGFORADEAL|WHATDYASAY", "HADESLOOKINGFORADEAL|WHATDYASAY@10-56"]) {
      it(`${key}: opponent lets you draw 2`, () => {
        const { e, victim } = mk();
        expect(e.asPlayerOne().playCard(hadesLookingForADeal)).toBeSuccessfulCommand();
        const before = e.getCardInstanceIdsInZone("hand", PLAYER_ONE).length;
        expect(e.asPlayerOne().resolveNextBag({ resolveOptional: true, targets: [victim] })).toBeSuccessfulCommand();
        expect(e.asPlayerTwo().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
        expect(e.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(before + 2);
        expect(e.asPlayerTwo().getCardZone(victim)).toBe("play");
      });
      it(`${key}: opponent puts the chosen character on the bottom of their deck instead`, () => {
        const { e, victim } = mk();
        expect(e.asPlayerOne().playCard(hadesLookingForADeal)).toBeSuccessfulCommand();
        const before = e.getCardInstanceIdsInZone("hand", PLAYER_ONE).length;
        expect(e.asPlayerOne().resolveNextBag({ resolveOptional: true, targets: [victim] })).toBeSuccessfulCommand();
        expect(e.asPlayerTwo().resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
        expect(e.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(before);
        expect(e.asPlayerTwo().getCardZone(victim)).toBe("deck");
        expect(e.getCardInstanceIdsInZone("deck", PLAYER_TWO)[0]).toBe(e.findCardInstanceId(victim, "deck", PLAYER_TWO));
      });
    }
  });

  describe("Un Poco Loco", () => {
    const mk = (costs: [number, number]) => {
      const a = mc("A", costs[0]);
      const b = mc("B", costs[1]);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [unPocoLoco],
        play: [a, b],
        inkwell: unPocoLoco.cost,
        deck: 3,
      });
      return { e, a, b };
    };
    for (const key of ["UNPOCOLOCO|action#1", "UNPOCOLOCO|action#1@14-63"]) {
      it(`${key}: one of the two chosen is cost 3 or less - both return to hand`, () => {
        const { e, a, b } = mk([2, 6]);
        expect(e.asPlayerOne().playCard(unPocoLoco, { targets: [a, b] })).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(e.asPlayerOne().getCardZone(a)).toBe("hand");
        expect(e.asPlayerOne().getCardZone(b)).toBe("hand");
      });
      it(`${key}: both chosen cost more than 3 - nothing returns`, () => {
        const { e, a, b } = mk([4, 6]);
        expect(e.asPlayerOne().playCard(unPocoLoco, { targets: [a, b] })).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(e.asPlayerOne().getCardZone(a)).toBe("play");
        expect(e.asPlayerOne().getCardZone(b)).toBe("play");
      });
    }
  });
});
