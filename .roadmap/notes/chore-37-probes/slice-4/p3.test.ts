import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockSong } from "@tcg/lorcana-engine/testing";
import { PLAYER_ONE, PLAYER_TWO, mc, mi, ml, settle } from "./h";
import { brunoMadrigalSeeingTheFuture } from "../012/characters/156-bruno-madrigal-seeing-the-future";
import { closetDoorPortal } from "../013/items/170-closet-door-portal";
import { henWensVisions } from "../010/actions/161-hen-wens-visions";
import { hiroHamadaTeamLeader } from "../006/characters/154-hiro-hamada-team-leader";
import { lookAtThisFamily } from "../009/actions/025-look-at-this-family";
import { mightSolveAMystery } from "../010/actions/163-might-solve-a-mystery";
import { reflection } from "../001/actions/065-reflection";
import { whatElseCanIDo } from "../012/actions/163-what-else-can-i-do";
import { youveGotAFriendInMeEnchanted } from "../012/actions/225-youve-got-a-friend-in-me-enchanted";

// fixture deck arrays list bottom -> top: the LAST element is the top card
const top = (e: any, p: string) => {
  const d = e.getCardInstanceIdsInZone("deck", p);
  return d[d.length - 1];
};
const bottom = (e: any, p: string) => e.getCardInstanceIdsInZone("deck", p)[0];

describe("p3 look setups", () => {
  describe("Bruno Madrigal CHANGE THE OUTCOME", () => {
    const mk = () => {
      const t = mc("Opp Top", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [brunoMadrigalSeeingTheFuture], inkwell: brunoMadrigalSeeingTheFuture.cost, deck: 3 },
        { deck: [mc("Opp B1", 1), mc("Opp B2", 1), t] },
      );
      return { e, t };
    };
    it("BRUNOMADRIGALSEEINGTHEFUTURE|CHANGETHEOUTCOME: look at chosen (opposing) player's top card and put it on the bottom", () => {
      const { e, t } = mk();
      expect(e.asPlayerOne().playCard(brunoMadrigalSeeingTheFuture)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextBag({ resolveOptional: true, playerTargets: PLAYER_TWO })).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-bottom", cards: [t] }] }),
      ).toBeSuccessfulCommand();
      expect(bottom(e, PLAYER_TWO)).toBe(e.findCardInstanceId(t, "deck", PLAYER_TWO));
    });
    it("BRUNOMADRIGALSEEINGTHEFUTURE|CHANGETHEOUTCOME: or leave it on top", () => {
      const { e, t } = mk();
      expect(e.asPlayerOne().playCard(brunoMadrigalSeeingTheFuture)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextBag({ resolveOptional: true, playerTargets: PLAYER_TWO })).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-top", cards: [t] }] }),
      ).toBeSuccessfulCommand();
      expect(top(e, PLAYER_TWO)).toBe(e.findCardInstanceId(t, "deck", PLAYER_TWO));
    });
  });

  describe("Closet Door Portal WHO'S THERE?", () => {
    const mk = (c: any) => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: closetDoorPortal, exerted: false }],
        inkwell: 2,
        deck: [mc("F1", 1), mc("F2", 1), c],
      });
      return e;
    };
    it("CLOSETDOORPORTAL|WHOSTHERE: plays a cost-6-or-less card for free, then portal goes to inkwell facedown exerted", () => {
      const c = mc("Six Drop", 6);
      const e = mk(c);
      expect(e.asPlayerOne().activateAbility(closetDoorPortal)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "play", cards: [c] }] }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(c)).toBe("play");
      expect(e.asPlayerOne().getCardZone(closetDoorPortal)).toBe("inkwell");
      expect(e.asPlayerOne().isExerted(closetDoorPortal)).toBe(true);
      expect(e.isCardFaceDown(closetDoorPortal, "inkwell", PLAYER_ONE)).toBe(true);
    });
    it("CLOSETDOORPORTAL|WHOSTHERE: a cost-7 card can't be played this way", () => {
      const c = mc("Seven Drop", 7);
      const e = mk(c);
      expect(e.asPlayerOne().activateAbility(closetDoorPortal)).toBeSuccessfulCommand();
      const r = e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "play", cards: [c] }] });
      expect(e.asPlayerOne().getCardZone(c)).not.toBe("play");
      expect(r.success).toBe(false);
    });
  });

  it("HENWENSVISIONS|action#1: put 1 of the top 4 on top and the rest on the bottom", () => {
    const [a, b, c, d] = [mc("A", 1), mc("B", 1), mc("C", 1), mc("D", 1)];
    const deep = mc("Deep", 1);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [henWensVisions],
      inkwell: henWensVisions.cost,
      deck: [deep, a, b, c, d],
    });
    expect(e.asPlayerOne().playCard(henWensVisions)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-top", cards: [b] }] }),
    ).toBeSuccessfulCommand();
    expect(top(e, PLAYER_ONE)).toBe(e.findCardInstanceId(b, "deck", PLAYER_ONE));
    // the "Deep" card (not looked at) must no longer be at the bottom: the other 3 went beneath it
    const deck = e.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(deck).toHaveLength(5);
    expect(deck[deck.length - 1]).toBe(e.findCardInstanceId(b, "deck", PLAYER_ONE));
    // "the rest on the bottom": a, c, d go BELOW the unseen card, so it sits just under the new top card
    expect(deck[3]).toBe(e.findCardInstanceId(deep, "deck", PLAYER_ONE));
    expect(new Set(deck.slice(0, 3))).toEqual(
      new Set([a, c, d].map((x) => e.findCardInstanceId(x, "deck", PLAYER_ONE))),
    );
  });

  describe("Hiro Hamada SHAPE THE FUTURE", () => {
    const mk = () => {
      const t = mc("Top", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: hiroHamadaTeamLeader, isDrying: false }],
        inkwell: 2,
        deck: [mc("Under", 1), t],
      });
      return { e, t };
    };
    it("HIROHAMADATEAMLEADER|activated#1: put top card on the bottom", () => {
      const { e, t } = mk();
      expect(e.asPlayerOne().activateAbility(hiroHamadaTeamLeader)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-bottom", cards: [t] }] }),
      ).toBeSuccessfulCommand();
      expect(bottom(e, PLAYER_ONE)).toBe(e.findCardInstanceId(t, "deck", PLAYER_ONE));
      expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });
    it("HIROHAMADATEAMLEADER|activated#1: or keep it on top", () => {
      const { e, t } = mk();
      expect(e.asPlayerOne().activateAbility(hiroHamadaTeamLeader)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-top", cards: [t] }] }),
      ).toBeSuccessfulCommand();
      expect(top(e, PLAYER_ONE)).toBe(e.findCardInstanceId(t, "deck", PLAYER_ONE));
    });
  });

  describe("Look at This Family", () => {
    const mk = () => {
      const c1 = mc("Ch1", 1), c2 = mc("Ch2", 1), c3 = mc("Ch3", 1), it1 = mi("Gadget", 1), o = mc("Ch4", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [lookAtThisFamily],
        inkwell: lookAtThisFamily.cost,
        deck: [o, it1, c3, c2, c1],
      });
      return { e, c1, c2, c3, it1 };
    };
    it("LOOKATTHISFAMILY|action#1: up to 2 character cards into hand", () => {
      const { e, c1, c2 } = mk();
      expect(e.asPlayerOne().playCard(lookAtThisFamily)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [c1, c2] }] }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(c1)).toBe("hand");
      expect(e.asPlayerOne().getCardZone(c2)).toBe("hand");
      expect(e.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(3);
    });
    it("LOOKATTHISFAMILY|action#1: a third character, or a non-character, is refused", () => {
      const { e, c1, c2, c3, it1 } = mk();
      expect(e.asPlayerOne().playCard(lookAtThisFamily)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [c1, c2, c3] }] }).success).toBe(false);
      expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [it1] }] }).success).toBe(false);
    });
  });

  describe("Might Solve a Mystery", () => {
    const mk = () => {
      const c1 = mc("Ch1", 1), c2 = mc("Ch2", 1), it1 = mi("Gadget", 1), o = mc("Ch4", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mightSolveAMystery],
        inkwell: mightSolveAMystery.cost,
        deck: [o, it1, c2, c1],
      });
      return { e, c1, c2, it1 };
    };
    it("MIGHTSOLVEAMYSTERY|action#1: one character and one item go to hand", () => {
      const { e, c1, it1 } = mk();
      expect(e.asPlayerOne().playCard(mightSolveAMystery)).toBeSuccessfulCommand();
      expect(
        e.asPlayerOne().resolveNextPending({
          destinations: [{ zone: "hand", cards: [c1] }, { zone: "hand", cards: [it1] }],
        }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(c1)).toBe("hand");
      expect(e.asPlayerOne().getCardZone(it1)).toBe("hand");
      expect(e.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(2);
    });
    it("MIGHTSOLVEAMYSTERY|action#1: two characters are refused (up to 1 character card)", () => {
      const { e, c1, c2 } = mk();
      expect(e.asPlayerOne().playCard(mightSolveAMystery)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [c1, c2] }] }).success).toBe(false);
    });
  });

  describe("Reflection", () => {
    const mk = () => {
      const [a, b, c] = [mc("A", 1), mc("B", 1), mc("C", 1)];
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [reflection],
        inkwell: reflection.cost,
        deck: [mc("Deep", 1), a, b, c],
      });
      return { e, a, b, c };
    };
    it("REFLECTION|action#1: put the top 3 back on top in the chosen order", () => {
      const r1 = mk();
      expect(r1.e.asPlayerOne().playCard(reflection)).toBeSuccessfulCommand();
      expect(
        r1.e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-top", cards: [r1.a, r1.b, r1.c] }] }),
      ).toBeSuccessfulCommand();
      const d1 = r1.e.getCardInstanceIdsInZone("deck", PLAYER_ONE);
      const r2 = mk();
      expect(r2.e.asPlayerOne().playCard(reflection)).toBeSuccessfulCommand();
      expect(
        r2.e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "deck-top", cards: [r2.c, r2.b, r2.a] }] }),
      ).toBeSuccessfulCommand();
      const d2 = r2.e.getCardInstanceIdsInZone("deck", PLAYER_ONE);
      expect(d1).toHaveLength(4);
      expect(d2).toHaveLength(4);
      // the unseen bottom card stays at the bottom; the 3 looked-at cards stay above it
      expect(d1[0]).toBe(d2[0]);
      // listing the cards in the opposite order yields the opposite deck order
      expect(d1.slice(1)).toEqual([...d2.slice(1)].reverse());
    });
  });

  describe("What Else Can I Do?", () => {
    const mk = (sing: boolean) => {
      const a = mc("A", 1), b = mc("B", 1);
      const singer = mc("Big Singer", 5);
      const bystander = mc("Bystander", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [whatElseCanIDo],
        play: [{ card: singer, isDrying: false }, bystander],
        inkwell: sing ? 0 : whatElseCanIDo.cost,
        deck: [mc("Deep", 1), b, a],
      });
      return { e, a, b, singer, bystander };
    };
    for (const key of ["WHATELSECANIDO|action#1", "WHATELSECANIDO|action#1@12-237"]) {
      it(`${key}: one of top 2 to hand, the other to inkwell facedown exerted; no Ward when not sung`, () => {
        const { e, a, b, bystander } = mk(false);
        expect(e.asPlayerOne().playCard(whatElseCanIDo)).toBeSuccessfulCommand();
        expect(
          e.asPlayerOne().resolveNextPending({
            destinations: [{ zone: "hand", cards: [a] }, { zone: "inkwell", cards: [b] }],
          }),
        ).toBeSuccessfulCommand();
        expect(e.asPlayerOne().getCardZone(a)).toBe("hand");
        expect(e.asPlayerOne().getCardZone(b)).toBe("inkwell");
        expect(e.asPlayerOne().isExerted(b)).toBe(true);
        expect(e.isCardFaceDown(b, "inkwell", PLAYER_ONE)).toBe(true);
        expect(e.asPlayerOne().hasKeyword(bystander, "Ward")).toBe(false);
      });
      it(`${key}: when a character sang it, your characters gain Ward`, () => {
        const { e, a, b, singer, bystander } = mk(true);
        expect(e.asPlayerOne().singSong(whatElseCanIDo, singer)).toBeSuccessfulCommand();
        expect(
          e.asPlayerOne().resolveNextPending({
            destinations: [{ zone: "hand", cards: [a] }, { zone: "inkwell", cards: [b] }],
          }),
        ).toBeSuccessfulCommand();
        expect(e.asPlayerOne().hasKeyword(bystander, "Ward")).toBe(true);
        expect(e.asPlayerOne().hasKeyword(singer, "Ward")).toBe(true);
      });
    }
  });

  describe("You've Got a Friend in Me", () => {
    const toy = (n: string) => mc(n, 1, { classifications: ["Storyborn", "Toy"] });
    const mk = () => {
      const t1 = toy("Toy1"), t2 = toy("Toy2"), t3 = toy("Toy3"), plain = mc("Plain", 1), o = mc("Other", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [youveGotAFriendInMeEnchanted],
        inkwell: youveGotAFriendInMeEnchanted.cost,
        deck: [o, plain, t3, t2, t1],
      });
      return { e, t1, t2, t3, plain };
    };
    for (const key of ["YOUVEGOTAFRIENDINME|action#1", "YOUVEGOTAFRIENDINME|action#1@12-30"]) {
      it(`${key}: up to 2 Toy character cards go to hand`, () => {
        const { e, t1, t2 } = mk();
        expect(e.asPlayerOne().playCard(youveGotAFriendInMeEnchanted)).toBeSuccessfulCommand();
        expect(
          e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [t1, t2] }] }),
        ).toBeSuccessfulCommand();
        expect(e.asPlayerOne().getCardZone(t1)).toBe("hand");
        expect(e.asPlayerOne().getCardZone(t2)).toBe("hand");
      });
      it(`${key}: a non-Toy character, or a third Toy, is refused`, () => {
        const { e, t1, t2, t3, plain } = mk();
        expect(e.asPlayerOne().playCard(youveGotAFriendInMeEnchanted)).toBeSuccessfulCommand();
        expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [plain] }] }).success).toBe(false);
        expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [t1, t2, t3] }] }).success).toBe(false);
      });
    }
  });
});
