
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockItem, createMockSong } from "@tcg/lorcana-engine/testing";
import { shift } from "../../../helpers/abilities/shift";
import { alistairKreiAmbitiousEntrepreneur } from "../../006/characters/087-alistair-krei-ambitious-entrepreneur";
import { buckySquirrelSqueakTutor } from "../../002/characters/073-bucky-squirrel-squeak-tutor";
import { lenaSabrewingMysteriousDuck } from "../../010/characters/042-lena-sabrewing-mysterious-duck";
import { ichabodCraneBookishSchoolmaster } from "../../010/characters/148-ichabod-crane-bookish-schoolmaster";
import { isabelaMadrigalInTheMoment } from "../../007/characters/025-isabela-madrigal-in-the-moment";
import { rayaGuidanceSeeker } from "../../007/characters/186-raya-guidance-seeker";

const oppItem = createMockItem({ id: "k7-item", name: "OppItem", cost: 1 });
const baseChar = createMockCharacter({ id: "k7-base", name: "ShiftBase", version: "Base", cost: 1 });
const floodborn = createMockCharacter({ id: "k7-flood", name: "ShiftBase", version: "Flooded", cost: 4, classifications: ["Floodborn", "Hero"], abilities: [shift(2)] });
const under = createMockCharacter({ id: "k7-under", name: "UnderCard", cost: 1 });
const lenaBase = createMockCharacter({ id: "k7-lenabase", name: "LenaBase", cost: 1 });
const big5 = createMockCharacter({ id: "k7-big5", name: "Big5", cost: 5 });
const h1 = createMockCharacter({ id: "k7-h1", name: "H1", cost: 1 });
const h2 = createMockCharacter({ id: "k7-h2", name: "H2", cost: 1 });
const singer = createMockCharacter({ id: "k8-singer", name: "Singer", cost: 5 });
const song = createMockSong({ id: "k8-song", name: "K8Song", cost: 1, text: "A song." });
const oppAtk = createMockCharacter({ id: "k8-atk", name: "OppAtk", cost: 1, strength: 3, willpower: 5 });
const inkCard = createMockCharacter({ id: "k8-ink", name: "InkCard", cost: 1, inkable: true });

describe("K7 type:if conditions", () => {
  it("Alistair Krei: gains 1 lore when opponent has an item", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [alistairKreiAmbitiousEntrepreneur], inkwell: 3, deck: 3 }, { play: [oppItem], deck: 3 });
    expect(g.asPlayerOne().playCard(alistairKreiAmbitiousEntrepreneur)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(alistairKreiAmbitiousEntrepreneur)).toBe("play");
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K7 alistair lore", g.getLore("player_one"), "bag", g.asPlayerOne().getBagCount(), "pend", g.asPlayerOne().getPendingEffects().length);
    expect(g.getLore("player_one")).toBe(1);
  });
  it("Bucky Squeak Tutor: opponent discards when a Floodborn is shifted in", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [buckySquirrelSqueakTutor, baseChar], hand: [floodborn], inkwell: 2, deck: 3 },
      { hand: [h1, h2], deck: 3 },
    );
    const baseId = g.findCardInstanceId(baseChar, "play", "player_one");
    const r = g.asPlayerOne().playCard(floodborn, { cost: { cost: "shift", shiftTarget: baseId } } as any);
    console.log("K7 bucky play", JSON.stringify(r));
    expect(r).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(floodborn)).toBe("play"); // control
    expect(g.getCardsUnder(floodborn).length).toBe(1); // control: shift used
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K7 bucky pendP2", g.asPlayerTwo().getPendingEffects().length, "bag", g.asPlayerOne().getBagCount(), "hand P2", g.asPlayerTwo().getZonesCardCount().hand);
    expect(g.asPlayerTwo().getPendingEffects().length + (2 - g.asPlayerTwo().getZonesCardCount().hand)).toBeGreaterThan(0);
  });
  it("Lena Sabrewing: gains 1 lore with a card under a character", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: lenaBase, cardsUnder: [under] }], hand: [lenaSabrewingMysteriousDuck], inkwell: 4, deck: 3 });
    expect(g.getCardsUnder(lenaBase).length).toBe(1); // control
    expect(g.asPlayerOne().playCard(lenaSabrewingMysteriousDuck)).toBeSuccessfulCommand();
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K7 lena lore", g.getLore("player_one"));
    expect(g.getLore("player_one")).toBe(1);
  });
  it("Ichabod Crane: inks top card after questing if a cost-5 character was played this turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [ichabodCraneBookishSchoolmaster], hand: [big5], inkwell: 5, deck: 3 });
    expect(g.asPlayerOne().playCard(big5)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(big5)).toBe("play");
    const inkBefore = g.asPlayerOne().getTotalInk("player_one");
    expect(g.asPlayerOne().quest(ichabodCraneBookishSchoolmaster)).toBeSuccessfulCommand();
    expect(g.getLore("player_one")).toBe(2); // control: quest happened
    g.asPlayerOne().resolveAllBagEffects();
    const inkAfter = g.asPlayerOne().getTotalInk("player_one");
    console.log("K7 ichabod ink", inkBefore, inkAfter);
    expect(inkAfter).toBe(inkBefore + 1);
  });
});

describe("K7 control: same Bucky ability with supported used-shift condition", () => {
  it("opponent is prompted to discard", () => {
    const ab: any = (buckySquirrelSqueakTutor as any).abilities[0];
    const bucky2: any = { ...buckySquirrelSqueakTutor, id: "k7-bucky2", canonicalId: "ci_k7-bucky2", slug: "k7-bucky2", abilities: [{ ...ab, effect: { ...ab.effect, condition: { type: "used-shift" } } }] };
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [bucky2, baseChar], hand: [floodborn], inkwell: 2, deck: 3 },
      { hand: [h1, h2], deck: 3 },
    );
    const baseId = g.findCardInstanceId(baseChar, "play", "player_one");
    expect(g.asPlayerOne().playCard(floodborn, { cost: { cost: "shift", shiftTarget: baseId } } as any)).toBeSuccessfulCommand();
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K7 bucky control pendP2", g.asPlayerTwo().getPendingEffects().length);
    expect(g.asPlayerTwo().getPendingEffects().length).toBe(1);
  });
});

describe("K8 missing durations", () => {
  it("Isabela: can't be challenged persists through opponent's turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: isabelaMadrigalInTheMoment, exerted: true }, singer], hand: [song], deck: 3 },
      { play: [oppAtk], deck: 3 },
    );
    expect(g.asPlayerOne().singSong(song, singer)).toBeSuccessfulCommand();
    g.asPlayerOne().resolveAllBagEffects();
    expect(g.hasRestriction(isabelaMadrigalInTheMoment, "cant-be-challenged")).toBe(true); // control
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    console.log("K8 isabela restriction in opp turn", g.hasRestriction(isabelaMadrigalInTheMoment, "cant-be-challenged"));
    const r = g.asPlayerTwo().challenge(oppAtk, isabelaMadrigalInTheMoment);
    console.log("K8 isabela challenge", JSON.stringify(r));
    expect(r.success).toBe(false);
  });
  it("Raya Guidance Seeker: Resist +1 lasts until start of next turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [rayaGuidanceSeeker], hand: [inkCard], deck: 3 },
      { play: [oppAtk], deck: 3 },
    );
    expect(g.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K8 raya resist after ink", g.getKeywordValue(rayaGuidanceSeeker, "Resist"));
    expect(g.getKeywordValue(rayaGuidanceSeeker, "Resist")).toBe(1); // control
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    console.log("K8 raya resist in opp turn", g.getKeywordValue(rayaGuidanceSeeker, "Resist"));
    expect(g.getKeywordValue(rayaGuidanceSeeker, "Resist")).toBe(1);
  });
});
