import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { PLAYER_ONE, PLAYER_TWO, mc, mi, ml, settle } from "./h";
import { almaMadrigalFamilyMatriarch } from "../004/characters/002-alma-madrigal-family-matriarch";
import { theIslandsIPulledFromTheSea } from "../006/actions/130-the-islands-i-pulled-from-the-sea";
import { woodyBuzzLightyearBestBuddies } from "../013/characters/028-woody-buzz-lightyear-best-buddies";
import { colorsOfTheWind } from "../011/actions/064-colors-of-the-wind";
import { donaldDuckRubyChampion } from "../010/characters/121-donald-duck-ruby-champion";
import { carlFredricksenOnTheMove } from "../013/characters/113-carl-fredricksen-on-the-move";
import { withAFewGoodFriends } from "../013/actions/065-with-a-few-good-friends";
import { minnieMouseUrbanVisionary } from "../014/characters/155-minnie-mouse-urban-visionary";
import { angelaNightWarrior } from "../011/characters/187-angela-night-warrior";
import { demonaImperiousSpellcaster } from "../014/characters/056-demona-imperious-spellcaster";
import { scarCreatedByTheVine } from "../013/characters/194-scar-created-by-the-vine";

const top = (e: any, p: string) => {
  const d = e.getCardInstanceIdsInZone("deck", p);
  return d[d.length - 1];
};
const handN = (e: any, p: string) => e.getCardInstanceIdsInZone("hand", p).length;

describe("p5 search / computed / count / reveal", () => {
  it("ALMAMADRIGALFAMILYMATRIARCH|TOTHETABLE: search for a Madrigal character, shuffle, put it on TOP of the deck (not in hand)", () => {
    const mad = mc("Mirabel", 2, { classifications: ["Storyborn", "Madrigal"] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [almaMadrigalFamilyMatriarch],
      inkwell: almaMadrigalFamilyMatriarch.cost,
      deck: [mc("D1", 1), mad, mc("D2", 1), mc("D3", 1)],
    });
    expect(e.asPlayerOne().playCard(almaMadrigalFamilyMatriarch)).toBeSuccessfulCommand();
    const before = handN(e, PLAYER_ONE);
    const r = settle(e.asPlayerOne(), { targets: [mad] });
    console.log("ALMA", JSON.stringify(r), e.asPlayerOne().getCardZone(mad), e.asPlayerOne().getBagCount(), JSON.stringify(e.asPlayerOne().getPendingEffects()).slice(0, 600));
    expect(e.asPlayerOne().getCardZone(mad)).toBe("deck");
    expect(top(e, PLAYER_ONE)).toBe(e.findCardInstanceId(mad, "deck", PLAYER_ONE));
    expect(handN(e, PLAYER_ONE)).toBe(before);
  });

  it("ALMAMADRIGALFAMILYMATRIARCH|TOTHETABLE: only a Madrigal character card may be searched for", () => {
    const mad = mc("Mirabel", 2, { classifications: ["Storyborn", "Madrigal"] });
    const other = mc("Not A Madrigal", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [almaMadrigalFamilyMatriarch],
      inkwell: almaMadrigalFamilyMatriarch.cost,
      deck: [mc("D1", 1), mad, other],
    });
    expect(e.asPlayerOne().playCard(almaMadrigalFamilyMatriarch)).toBeSuccessfulCommand();
    settle(e.asPlayerOne(), { targets: [other] });
    expect(e.asPlayerOne().getCardZone(other)).toBe("deck");
  });

  it("THEISLANDSIPULLEDFROMTHESEA|action#1 (+@6-216): search a location, reveal, put into hand", () => {
    const loc = ml("Found Place", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [theIslandsIPulledFromTheSea],
      inkwell: theIslandsIPulledFromTheSea.cost,
      deck: [mc("D1", 1), loc, mc("D2", 1)],
    });
    expect(e.asPlayerOne().playCard(theIslandsIPulledFromTheSea)).toBeSuccessfulCommand();
    const r = settle(e.asPlayerOne(), { targets: [loc] });
    console.log("ISLANDS", JSON.stringify(r), e.asPlayerOne().getCardZone(loc), JSON.stringify(e.asPlayerOne().getPendingEffects()).slice(0, 600));
    expect(e.asPlayerOne().getCardZone(loc)).toBe("hand");
  });
  it("THEISLANDSIPULLEDFROMTHESEA|action#1: a non-location card can't be taken", () => {
    const loc = ml("Found Place", 2);
    const other = mc("Other", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [theIslandsIPulledFromTheSea],
      inkwell: theIslandsIPulledFromTheSea.cost,
      deck: [loc, other, mc("D2", 1)],
    });
    expect(e.asPlayerOne().playCard(theIslandsIPulledFromTheSea)).toBeSuccessfulCommand();
    settle(e.asPlayerOne(), { targets: [other] });
    expect(e.asPlayerOne().getCardZone(other)).not.toBe("hand");
  });

  describe("Woody & Buzz TO INFINITY...", () => {
    const mk = (mine: number, theirs: number) => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [woodyBuzzLightyearBestBuddies, ...Array.from({ length: mine }, (_, i) => mc(`M${i}`, 1))], inkwell: woodyBuzzLightyearBestBuddies.cost, deck: 10 },
        { hand: theirs, deck: 3 },
      );
      return e;
    };
    for (const key of ["WOODYBUZZLIGHTYEARBESTBUDDIES|TOINFINITY", "WOODYBUZZLIGHTYEARBESTBUDDIES|TOINFINITY@13-28"]) {
      it(`${key}: opponent has more cards - draw until equal`, () => {
        const e = mk(1, 5);
        expect(e.asPlayerOne().playCard(woodyBuzzLightyearBestBuddies)).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(handN(e, PLAYER_ONE)).toBe(5);
        expect(handN(e, PLAYER_TWO)).toBe(5);
      });
      it(`${key}: opponent has no more cards - draw nothing`, () => {
        const e = mk(3, 2);
        expect(e.asPlayerOne().playCard(woodyBuzzLightyearBestBuddies)).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(handN(e, PLAYER_ONE)).toBe(3);
      });
    }
  });

  describe("Colors of the Wind", () => {
    const mk = (mine: string[], theirs: string[]) => {
      const m = mc("Mine Top", 1, { inkType: mine });
      const t = mc("Their Top", 1, { inkType: theirs });
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [colorsOfTheWind], inkwell: colorsOfTheWind.cost, deck: [mc("D1", 1), mc("D2", 1), mc("D3", 1), m] },
        { deck: [mc("E1", 1), t] },
      );
      return e;
    };
    for (const key of ["COLORSOFTHEWIND|action#1", "COLORSOFTHEWIND|action#1@11-64"]) {
      it(`${key}: two different ink types revealed - draw 2`, () => {
        const e = mk(["amber"], ["ruby"]);
        expect(e.asPlayerOne().playCard(colorsOfTheWind)).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(handN(e, PLAYER_ONE)).toBe(2);
      });
      it(`${key}: same ink type revealed - draw 1`, () => {
        const e = mk(["amber"], ["amber"]);
        expect(e.asPlayerOne().playCard(colorsOfTheWind)).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(handN(e, PLAYER_ONE)).toBe(1);
      });
      it(`${key}: a dual-ink card counts for both of its inks`, () => {
        const e = mk(["amber", "ruby"], ["amber"]);
        expect(e.asPlayerOne().playCard(colorsOfTheWind)).toBeSuccessfulCommand();
        settle(e.asPlayerOne());
        expect(handN(e, PLAYER_ONE)).toBe(2);
      });
    }
  });

  describe("With a Few Good Friends", () => {
    const mk = () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [withAFewGoodFriends],
          play: [mc("Amber Guy", 1), mc("Ruby Guy", 1, { inkType: ["ruby"] }), mc("Ruby Guy 2", 1, { inkType: ["ruby"] })],
          inkwell: withAFewGoodFriends.cost,
          deck: 5,
        },
        { deck: 5 },
      );
      return e;
    };
    it("WITHAFEWGOODFRIENDS|action#1: chosen player (you) draws one per different ink type among your characters", () => {
      const e = mk();
      expect(e.asPlayerOne().playCard(withAFewGoodFriends)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextPending({ targets: [PLAYER_ONE] })).toBeSuccessfulCommand();
      expect(handN(e, PLAYER_ONE)).toBe(2);
    });
    it("WITHAFEWGOODFRIENDS|action#1: chosen player (opponent) draws that many instead", () => {
      const e = mk();
      expect(e.asPlayerOne().playCard(withAFewGoodFriends)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextPending({ targets: [PLAYER_TWO] })).toBeSuccessfulCommand();
      expect(handN(e, PLAYER_TWO)).toBe(2);
      expect(handN(e, PLAYER_ONE)).toBe(0);
    });
  });
});

describe("p5 static/filters/triggers", () => {
  describe("Donald Duck - Ruby Champion", () => {
    const mk = () => {
      const ruby = mc("Ruby Guy", 2, { inkType: ["ruby"], strength: 2 });
      const ruby6 = mc("Ruby Big", 2, { inkType: ["ruby"], strength: 6 });
      const dual = mc("Dual Guy", 2, { inkType: ["ruby", "amber"], strength: 2 });
      const amber = mc("Amber Guy", 2, { inkType: ["amber"], strength: 6 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [donaldDuckRubyChampion, ruby, ruby6, dual, amber], deck: 3 });
      return { e, ruby, ruby6, dual, amber };
    };
    it("DONALDDUCKRUBYCHAMPION|HIGHENERGY: other Ruby characters get +1 S (not other inks, not himself)", () => {
      const { e, ruby, dual, amber } = mk();
      const p = e.asPlayerOne();
      expect(p.getDerivedStrengthForCard(ruby)).toBe(3);
      expect(p.getDerivedStrengthForCard(dual)).toBe(3);
      expect(p.getDerivedStrengthForCard(amber)).toBe(6);
      expect(p.getDerivedStrengthForCard(donaldDuckRubyChampion)).toBe(donaldDuckRubyChampion.strength);
    });
    it("DONALDDUCKRUBYCHAMPION|POWERFULREWARD: other Ruby characters with 7 S or more get +1 L", () => {
      const { e, ruby, ruby6, amber } = mk();
      const p = e.asPlayerOne();
      // 6 S + 1 from HIGH ENERGY = 7 S -> qualifies
      expect(p.getCardLore(ruby6)).toBe(1 + 1);
      expect(p.getCardLore(ruby)).toBe(1);
      expect(p.getCardLore(amber)).toBe(1);
    });
  });

  describe("Carl Fredricksen ADVENTURE AWAITS", () => {
    it("CARLFREDRICKSENONTHEMOVE|ADVENTURESAWAITS: questing at a location draws cards equal to its lore", () => {
      const loc = ml("Lore Three", 2, { lore: 3 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [loc, { card: carlFredricksenOnTheMove, atLocation: loc, isDrying: false }],
        deck: 8,
      });
      expect(e.asPlayerOne().quest(carlFredricksenOnTheMove)).toBeSuccessfulCommand();
      settle(e.asPlayerOne());
      expect(handN(e, PLAYER_ONE)).toBe(3);
    });
    it("CARLFREDRICKSENONTHEMOVE|ADVENTUREAWAITS: not at a location draws nothing", () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: carlFredricksenOnTheMove, isDrying: false }],
        deck: 8,
      });
      expect(e.asPlayerOne().quest(carlFredricksenOnTheMove)).toBeSuccessfulCommand();
      settle(e.asPlayerOne());
      expect(handN(e, PLAYER_ONE)).toBe(0);
    });
  });

  describe("Minnie Mouse ALL BY DESIGN", () => {
    it("MINNIEMOUSEURBANVISIONARY|ALLBYDESIGN: end of your turn with Minnie exerted - return one ink to hand, then exert all ink", () => {
      const ink = mc("Ink A", 2), ink2 = mc("Ink B", 2), ink3 = mc("Ink C", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: minnieMouseUrbanVisionary, isDrying: false }],
        inkwell: [ink, ink2, ink3],
        deck: 5,
      });
      const ids = e.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
      expect(e.asPlayerOne().quest(minnieMouseUrbanVisionary)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolveNextBag({ resolveOptional: true })).toBeSuccessfulCommand();
      const pend = e.asPlayerOne().getPendingEffects();
      console.log("MINNIE pending", JSON.stringify(pend.map((p: any) => [p.type, p.payload?.kind])), e.asPlayerOne().getBagCount());
      const r = e.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [ids[1]!] });
      console.log("MINNIE r", JSON.stringify(r), JSON.stringify(e.asPlayerOne().getPendingEffects().map((p: any) => [p.type, p.payload?.kind])));
      settle(e.asPlayerOne(), { targets: [ids[1]!] });
      expect(e.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toContain(ids[1]!);
      expect(e.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(2);
      expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });
    it("MINNIEMOUSEURBANVISIONARY|ALLBYDESIGN: Minnie ready at end of turn - no trigger", () => {
      const ink = mc("Ink A", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: minnieMouseUrbanVisionary, isDrying: false }],
        inkwell: [ink, ink],
        deck: 5,
      });
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getBagCount()).toBe(0);
      expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(2);
    });
  });

  describe("Angela ETERNAL NIGHT", () => {
    const mk = (withAngela: boolean) => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mc("H1", 1), mc("H2", 1), mc("H3", 1)],
        play: [
          { card: demonaImperiousSpellcaster, exerted: true, isDrying: false },
          ...(withAngela ? [{ card: angelaNightWarrior, isDrying: false }] : []),
        ],
        deck: 8,
      });
      return e;
    };
    it("ANGELANIGHTWARRIOR|ETERNALNIGHT: control - without Angela, Demona with 3+ cards in hand can't ready", () => {
      const e = mk(false);
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerOne().isExerted(demonaImperiousSpellcaster)).toBe(true);
    });
    it("ANGELANIGHTWARRIOR|ETERNALNIGHT: with Angela, Gargoyles lose Stone by Day and Demona readies", () => {
      const e = mk(true);
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerOne().isExerted(demonaImperiousSpellcaster)).toBe(false);
    });
  });

  describe("Scar FILL THE RANKS", () => {
    const mk = () => {
      const flood = mc("Flood Guy", 2, { classifications: ["Floodborn", "Hero"], strength: 1, willpower: 2 });
      const atk = mc("Attacker", 3, { strength: 5, willpower: 6 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: scarCreatedByTheVine, isDrying: false }, { card: flood, isDrying: false, exerted: true }], deck: 8 },
        { play: [{ card: atk, isDrying: false, exerted: true }], deck: 8 },
      );
      return { e, flood, atk };
    };
    it("SCARCREATEDBYTHEVINE|FILLTHERANKS: opponent's turn - your Floodborn banished, draw a card", () => {
      const { e, flood, atk } = mk();
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // P2's attacker readies at the start of its own turn
      const before = handN(e, PLAYER_ONE);
      expect(e.asPlayerTwo().challenge(atk, flood)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(flood)).toBe("discard");
      settle(e.asPlayerOne());
      expect(handN(e, PLAYER_ONE)).toBe(before + 1);
    });
    it("SCARCREATEDBYTHEVINE|FILLTHERANKS: your own turn - no draw", () => {
      const { e, flood, atk } = mk();
      // P2 exerts its attacker by questing, so P1's Floodborn can challenge it on P1's turn
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().quest(atk)).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      const before = handN(e, PLAYER_ONE);
      expect(e.asPlayerOne().challenge(flood, atk)).toBeSuccessfulCommand();
      settle(e.asPlayerOne());
      expect(e.asPlayerOne().getCardZone(flood)).toBe("discard");
      expect(handN(e, PLAYER_ONE)).toBe(before);
    });
  });
});
