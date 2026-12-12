import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { PLAYER_ONE, PLAYER_TWO, mc, mi, ml, settle } from "./h";
import { abuWiseSultan } from "../013/characters/043-abu-wise-sultan";
import { belleBeastCertainAsTheSun } from "../013/characters/132-belle-beast-certain-as-the-sun";
import { blueSmoke } from "../011/items/166-blue-smoke";
import { princeJohnsMirror } from "../005/items/098-prince-johns-mirror";
import { theNephewsPiggyBank } from "../008/items/044-the-nephews-piggy-bank";
import { brokenPod } from "../013/items/070-broken-pod";
import { brunosReturn } from "../009/actions/029-brunos-return";
import { focusedSearch } from "../013/actions/167-focused-search";
import { gopherHunnyCook } from "../013/characters/078-gopher-hunny-cook";
import { greatStoneDragon } from "../004/items/167-great-stone-dragon";
import { heiheiExpandedConsciousness } from "../007/characters/163-heihei-expanded-consciousness";
import { illuminaryTunnelsLinkedCaverns } from "../010/locations/202-illuminary-tunnels-linked-caverns";

describe("p1", () => {
  it("ABUWISESULTAN|RULERFORADAY: when Abu quests, banish him", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: abuWiseSultan, isDrying: false }],
      deck: 3,
    });
    expect(e.asPlayerOne().quest(abuWiseSultan)).toBeSuccessfulCommand();
    settle(e.asPlayerOne());
    expect(e.asPlayerOne().getCardZone(abuWiseSultan)).toBe("discard");
    expect(e.getLore(PLAYER_ONE)).toBe(abuWiseSultan.lore);
  });

  it("BELLEBEASTCERTAINASTHESUN|INSPIRINGDANCE: quest readies all cards in your inkwell", () => {
    const ink = mi("Ink", 1);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: belleBeastCertainAsTheSun, isDrying: false }],
      inkwell: [
        { card: ink, exerted: true },
        { card: ink, exerted: true },
        { card: ink, exerted: true },
      ],
      deck: 3,
    });
    expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(e.asPlayerOne().quest(belleBeastCertainAsTheSun)).toBeSuccessfulCommand();
    settle(e.asPlayerOne());
    expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(3);
  });

  describe("item cost reduction when you have a character named X in play", () => {
    const cases: [string, any, string, number][] = [
      ["BLUESMOKE|THEATRICALENTRANCE", blueSmoke, "Darkwing Duck", blueSmoke.cost],
      ["PRINCEJOHNSMIRROR|YOULOOKREGAL", princeJohnsMirror, "Prince John", princeJohnsMirror.cost],
      ["THENEPHEWSPIGGYBANK|INSIDEJOB", theNephewsPiggyBank, "Donald Duck", theNephewsPiggyBank.cost],
    ];
    for (const [key, item, who, cost] of cases) {
      it(`${key}: pays 1 less with ${who} in play`, () => {
        const named = mc(who, 2);
        const e = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [item],
          play: [named],
          inkwell: cost - 1,
          deck: 3,
        });
        expect(e.asPlayerOne().playCard(item)).toBeSuccessfulCommand();
        expect(e.asPlayerOne().getCardZone(item)).toBe("play");
        expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
      });
      it(`${key}: full price without ${who}`, () => {
        const e = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [item],
          play: [mc("Somebody Else", 2)],
          inkwell: cost - 1,
          deck: 3,
        });
        expect(e.asPlayerOne().playCard(item).success).toBe(false);
        expect(e.asPlayerOne().getCardZone(item)).toBe("hand");
      });
    }
  });

  it("BROKENPOD|RENEWALPROCESS: puts a card from chosen player's discard on the bottom of their deck", () => {
    const victim = mc("Victim", 3);
    const d1 = mc("Deck One", 1);
    const d2 = mc("Deck Two", 1);
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: brokenPod, isDrying: false }], inkwell: 1, deck: 3 },
      { discard: [victim], deck: [d1, d2] },
    );
    expect(e.asPlayerOne().activateAbility(brokenPod, { targets: [victim] })).toBeSuccessfulCommand();
    settle(e.asPlayerOne());
    expect(e.asPlayerTwo().getCardZone(victim)).toBe("deck");
    const deck = e.getCardInstanceIdsInZone("deck", PLAYER_TWO);
    // fixture deck arrays list bottom -> top, so index 0 is the bottom of the deck
    expect(deck).toHaveLength(3);
    expect(deck[0]).toBe(e.findCardInstanceId(victim, "deck", PLAYER_TWO));
  });

  describe("Bruno's Return", () => {
    for (const key of ["BRUNOSRETURN|action#1", "BRUNOSRETURN|action#1@9-29"]) {
      it(`${key}: return a character card from discard to hand and remove up to 2 damage`, () => {
        const dead = mc("Dead", 2);
        const hurt = mc("Hurt", 3);
        const e = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [brunosReturn],
          discard: [dead],
          play: [{ card: hurt, damage: 3 }],
          inkwell: brunosReturn.cost,
          deck: 3,
        });
        expect(e.asPlayerOne().playCard(brunosReturn, { targets: [dead, hurt] })).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(e.asPlayerOne().getCardZone(dead)).toBe("hand");
        expect(e.asPlayerOne().getDamage(hurt)).toBe(1);
      });
    }
  });

  describe("Focused Search", () => {
    const filler = () => [mc("Filler A", 1), mc("Filler B", 1), mc("Filler C", 1)];
    it("FOCUSEDSEARCH|action#1: take an item into hand, rest on the bottom", () => {
      const [a, b, c] = filler();
      const it1 = mi("Gadget", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [focusedSearch],
        inkwell: focusedSearch.cost,
        deck: [a, it1, b, c],
      });
      expect(e.asPlayerOne().playCard(focusedSearch)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [it1] }] }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(it1)).toBe("hand");
      expect(e.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(3);
    });
    it("FOCUSEDSEARCH|action#1: a character named Kevin is allowed", () => {
      const [a, b, c] = filler();
      const kevin = mc("Kevin", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [focusedSearch],
        inkwell: focusedSearch.cost,
        deck: [a, kevin, b, c],
      });
      expect(e.asPlayerOne().playCard(focusedSearch)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [kevin] }] }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(kevin)).toBe("hand");
    });
    it("FOCUSEDSEARCH|action#1: a character NOT named Kevin must be refused (printed: 'a character card named Kevin or an item card')", () => {
      const [a, b, c] = filler();
      const kevin = mc("Kevin", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [focusedSearch],
        inkwell: focusedSearch.cost,
        deck: [a, kevin, b, c],
      });
      expect(e.asPlayerOne().playCard(focusedSearch)).toBeSuccessfulCommand();
      const r = e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [a] }] });
      expect(r.success).toBe(false);
      expect(e.asPlayerOne().getCardZone(a)).not.toBe("hand");
    });
  });

  it("GOPHERHUNNYCOOK|DOWNTHEHOLE: may enter play exerted", () => {
    const mk = () =>
      LorcanaMultiplayerTestEngine.createWithFixture({ hand: [gopherHunnyCook], inkwell: gopherHunnyCook.cost, deck: 3 });
    const a = mk();
    expect(a.asPlayerOne().playCard(gopherHunnyCook, { enterPlayExerted: true })).toBeSuccessfulCommand();
    settle(a.asPlayerOne(), { enterPlayExerted: true });
    expect(a.asPlayerOne().isExerted(gopherHunnyCook)).toBe(true);
    const b = mk();
    expect(b.asPlayerOne().playCard(gopherHunnyCook)).toBeSuccessfulCommand();
    expect(b.asPlayerOne().isExerted(gopherHunnyCook)).toBe(false);
  });

  it("GREATSTONEDRAGON|AWAKEN: puts a character card from your discard into inkwell facedown and exerted", () => {
    const dead = mc("Dead", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: greatStoneDragon, exerted: false }],
      discard: [dead],
      deck: 3,
    });
    expect(e.asPlayerOne().activateAbility(greatStoneDragon, { targets: [dead] })).toBeSuccessfulCommand();
    settle(e.asPlayerOne());
    expect(e.asPlayerOne().getCardZone(dead)).toBe("inkwell");
    expect(e.asPlayerOne().isExerted(dead)).toBe(true);
    expect(e.isCardFaceDown(dead, "inkwell", PLAYER_ONE)).toBe(true);
  });

  it("HEIHEIEXPANDEDCONSCIOUSNESS|CLEARYOURMIND: when played, all cards in hand go into inkwell facedown exerted", () => {
    const h1 = mc("H1", 1);
    const h2 = mc("H2", 1);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [heiheiExpandedConsciousness, h1, h2],
      inkwell: heiheiExpandedConsciousness.cost,
      deck: 3,
    });
    expect(e.asPlayerOne().playCard(heiheiExpandedConsciousness)).toBeSuccessfulCommand();
    settle(e.asPlayerOne());
    expect(e.asPlayerOne().getCardZone(h1)).toBe("inkwell");
    expect(e.asPlayerOne().getCardZone(h2)).toBe("inkwell");
    expect(e.isCardFaceDown(h1, "inkwell", PLAYER_ONE)).toBe(true);
    expect(e.asPlayerOne().isExerted(h1)).toBe(true);
    expect(e.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
  });

  it("ILLUMINARYTUNNELSLINKEDCAVERNS|LOCUS: with a character here, locations cost 1 less", () => {
    const other = ml("Other Place", 2);
    const guy = mc("Guy", 1);
    const mk = (here: boolean) =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [other],
        play: [
          illuminaryTunnelsLinkedCaverns,
          here ? { card: guy, atLocation: illuminaryTunnelsLinkedCaverns } : guy,
        ],
        inkwell: 1,
        deck: 3,
      });
    const a = mk(true);
    expect(a.asPlayerOne().playCard(other)).toBeSuccessfulCommand();
    expect(a.asPlayerOne().getCardZone(other)).toBe("play");
    const b = mk(false);
    expect(b.asPlayerOne().playCard(other).success).toBe(false);
  });
});
