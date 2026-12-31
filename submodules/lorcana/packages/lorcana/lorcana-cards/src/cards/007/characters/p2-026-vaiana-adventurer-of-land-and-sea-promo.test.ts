import { describe, expect, it } from "bun:test";
import { cardHasName, hasSameName } from "@tcg/lorcana-engine";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { validateDeckForFormat, LORCANA_FORMATS, type CardFormatData } from "@tcg/lorcana-types";
import { moanaKakamoraLeader } from "../../006/characters/121-moana-kakamora-leader";
import { mauiHalfshark } from "../../006/characters/124-maui-half-shark";
import { moanaAdventurerOfLandAndSea } from "./156-moana-adventurer-of-land-and-sea";
import { vaianaAdventurerOfLandAndSeaP2Promo } from "./p2-026-vaiana-adventurer-of-land-and-sea-promo";

const vaiana = vaianaAdventurerOfLandAndSeaP2Promo;
const moana = moanaAdventurerOfLandAndSea;

// GooglyGlimmers (moderator), 2025-05-22: Vaiana and Moana are the same character. Plan 393.
describe("Vaiana - Adventurer of Land and Sea", () => {
  it("is a character Moana - Kakamora Leader can shift onto", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [moanaKakamoraLeader], play: [vaiana, mauiHalfshark], inkwell: 5, deck: 2 },
      { deck: 2 },
    );
    const one = game.asPlayerOne();
    const shiftOnto = (card: typeof vaiana) =>
      one.playCard(moanaKakamoraLeader, {
        cost: { cost: "shift", shiftTarget: game.findCardInstanceId(card, "play", PLAYER_ONE) },
      });
    expect(shiftOnto(mauiHalfshark).success).toBe(false);
    expect(shiftOnto(vaiana)).toBeSuccessfulCommand();
    expect(one.getCardZone(moanaKakamoraLeader)).toBe("play");
  });

  it("has the same name as Moana, both ways", () => {
    expect(hasSameName(vaiana, moana)).toBe(true);
    expect(hasSameName(moana, vaiana)).toBe(true);
    expect(cardHasName(vaiana, "Moana")).toBe(true);
    expect(cardHasName(moana, "Vaiana")).toBe(true);
    expect(hasSameName(vaiana, mauiHalfshark)).toBe(false);
  });

  it("counts together with Moana - Adventurer of Land and Sea in a deck", () => {
    const lookup = (id: string): CardFormatData | undefined => {
      const card = [vaiana, moana].find((candidate) => candidate.id === id);
      return card
        ? {
            canonicalId: card.canonicalId,
            fullName: `${card.name} - ${card.version}`,
            sets: ["ARC"],
            inkTypes: card.inkType,
          }
        : undefined;
    };
    const copies = (ofVaiana: number, ofMoana: number) =>
      validateDeckForFormat(
        [
          { cardId: vaiana.id, quantity: ofVaiana },
          { cardId: moana.id, quantity: ofMoana },
        ],
        lookup,
        { ...LORCANA_FORMATS.infinity, minDeckSize: 1 },
      ).rules.find((rule) => rule.kind === "CARD_QUANTITY")?.passed;
    expect(copies(2, 2)).toBe(true);
    expect(copies(1, 4)).toBe(false);
  });
});
