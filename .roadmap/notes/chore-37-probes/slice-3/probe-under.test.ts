import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { dashParrVioletParrSuperSiblings } from "../013/characters/133-dash-parr-violet-parr-super-siblings";
import { genieMagicalResearcher } from "../011/characters/049-genie-magical-researcher";
import { scroogeMcduckGhostlyEbenezer } from "../011/characters/104-scrooge-mcduck-ghostly-ebenezer";
import { scroogesCountingHouseEbenezersOffice } from "../011/locations/134-scrooges-counting-house-ebenezers-office";
import { wreckitRalphRagingWrecker } from "../011/characters/103-wreck-it-ralph-raging-wrecker";
import { blessedBagpipes } from "../010/items/101-blessed-bagpipes";
import { megaraSecretKeeper } from "../010/characters/086-megara-secret-keeper";
import { aladdinPrinceAli } from "../001";

const under = createMockCharacter({ id: "probe37e-under", name: "Under", cost: 1 });
const def = createMockCharacter({ id: "probe37e-def", name: "Def", cost: 2, strength: 1, willpower: 9 });

describe("probe37 cards-under-self", () => {
  it("Dash & Violet INCREDIBLE TACTICS: quest draws 1 card per card under; challenge draws 1 per card under", () => {
    const q = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: dashParrVioletParrSuperSiblings, isDrying: false, cardsUnder: [under, under, under] }], deck: 6 },
      { deck: 2 },
    );
    const h0 = q.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand;
    expect(q.asPlayerOne().quest(dashParrVioletParrSuperSiblings)).toBeSuccessfulCommand();
    if (q.asPlayerOne().getBagCount() > 0) expect(q.asPlayerOne().resolvePendingByCard(dashParrVioletParrSuperSiblings)).toBeSuccessfulCommand();
    expect(q.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(h0 + 3);

    const c = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: dashParrVioletParrSuperSiblings, isDrying: false, cardsUnder: [under, under] }], deck: 6 },
      { play: [{ card: def, exerted: true }], deck: 2 },
    );
    const h1 = c.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand;
    expect(c.asPlayerOne().challenge(dashParrVioletParrSuperSiblings, def)).toBeSuccessfulCommand();
    if (c.asPlayerOne().getBagCount() > 0) expect(c.asPlayerOne().resolvePendingByCard(dashParrVioletParrSuperSiblings)).toBeSuccessfulCommand();
    expect(c.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(h1 + 2);
  });

  it("Dash & Violet INCREDIBLE TACTICS: no cards under -> draws nothing", () => {
    const q = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: dashParrVioletParrSuperSiblings, isDrying: false }], deck: 6 },
      { deck: 2 },
    );
    const h0 = q.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand;
    expect(q.asPlayerOne().quest(dashParrVioletParrSuperSiblings)).toBeSuccessfulCommand();
    if (q.asPlayerOne().getBagCount() > 0) q.asPlayerOne().resolvePendingByCard(dashParrVioletParrSuperSiblings);
    expect(q.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(h0);
  });

  it("Genie INCREASING WISDOM: +1 L per card under him (0 under = base lore)", () => {
    const e0 = LorcanaMultiplayerTestEngine.createWithFixture({ play: [genieMagicalResearcher] });
    expect(e0.asPlayerOne().getCardLore(genieMagicalResearcher)).toBe(genieMagicalResearcher.lore);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: genieMagicalResearcher, isDrying: false, cardsUnder: [under, under, under] }],
    });
    expect(e.asPlayerOne().getCardLore(genieMagicalResearcher)).toBe(genieMagicalResearcher.lore + 3);
    expect(e.asPlayerOne().quest(genieMagicalResearcher)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getLore(PLAYER_ONE)).toBe(genieMagicalResearcher.lore + 3);
  });

  it("Scrooge McDuck Ghostly Ebenezer COUNTING COINS: +1 S and +1 W per card under him", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: scroogeMcduckGhostlyEbenezer, cardsUnder: [under, under] }],
    });
    const c = e.asPlayerOne().getCard(scroogeMcduckGhostlyEbenezer);
    expect(c.strength).toBe((scroogeMcduckGhostlyEbenezer.strength ?? 0) + 2);
    expect(c.willpower).toBe((scroogeMcduckGhostlyEbenezer.willpower ?? 0) + 2);
  });

  it("Scrooge's Counting House GOOD BUSINESS: +1 W and +1 L per card under this location", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: scroogesCountingHouseEbenezersOffice, cardsUnder: [under, under] }],
    });
    const loc = e.getCard(scroogesCountingHouseEbenezersOffice);
    expect(loc.willpower).toBe((scroogesCountingHouseEbenezersOffice.willpower ?? 0) + 2);
    expect(loc.lore).toBe((scroogesCountingHouseEbenezersOffice.lore ?? 0) + 2);
  });

  it("Wreck-it Ralph POWERED UP: +1 S per card under him", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: wreckitRalphRagingWrecker, cardsUnder: [under, under, under] }],
    });
    expect(e.asPlayerOne().getCard(wreckitRalphRagingWrecker).strength).toBe(
      (wreckitRalphRagingWrecker.strength ?? 0) + 3,
    );
  });

  it("Blessed Bagpipes MCDUCK HEIRLOOM: may put the top card of your deck facedown under a chosen Boost character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [aladdinPrinceAli],
      hand: [blessedBagpipes],
      inkwell: blessedBagpipes.cost,
      play: [megaraSecretKeeper],
    });
    const stored = e.findCardInstanceId(aladdinPrinceAli, "deck", "p1");
    expect(e.asPlayerOne().playCard(blessedBagpipes)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(blessedBagpipes, { resolveOptional: true, targets: [megaraSecretKeeper] }),
    ).toBeSuccessfulCommand();
    expect(e.getCardsUnder(megaraSecretKeeper)).toEqual([stored]);
  });
});
