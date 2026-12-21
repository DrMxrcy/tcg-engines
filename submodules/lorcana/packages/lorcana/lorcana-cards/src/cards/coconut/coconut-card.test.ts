// Coconut definitions and the match glue. A Coconut is not a card of the game
// (ruling Q1, plan 152): it never joins the card catalog or a deck, and the
// match keeps it in its player's `command` zone (plan 156).
import { describe, expect, it } from "bun:test";
import { LorcanaServer, createRecordCardCatalog, type PlayerId } from "@tcg/lorcana-engine";
import { PLAYER_ONE, PLAYER_TWO, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { allCards } from "../catalog-data";
import {
  allCoconuts,
  arielSpectacularSingerCoconut,
  coconutDeckInput,
  withCoconuts,
} from "./index";

describe("Coconut definitions", () => {
  it("each has a unique id, its full name, a version label and its source", () => {
    const ids = new Set<string>();
    for (const coconut of allCoconuts) {
      expect(ids.has(coconut.id)).toBe(false);
      ids.add(coconut.id);
      expect(coconut.id).toBe(`coconut-${String(coconut.catalogNumber).padStart(3, "0")}`);
      expect(coconut.fullName).toBe(
        coconut.version === undefined ? coconut.name : `${coconut.name} - ${coconut.version}`,
      );
      expect(coconut.fourCopyCardNames).toContain(coconut.fullName);
      expect(coconut.reminderText).toContain(coconut.fullName);
      expect(coconut.versionLabel).toMatch(/^Beta( \d+(\.\d+)?)?$/);
      expect(coconut.source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(coconut.abilities.length).toBeGreaterThan(0);
    }
  });

  it("no Coconut is in the card catalog", () => {
    const catalogIds = new Set(allCards.map((card) => card.id));
    for (const coconut of allCoconuts) {
      expect(catalogIds.has(coconut.id)).toBe(false);
    }
    expect(allCards.some((card) => card.set === "coconut")).toBe(false);
  });

  it("gives validateCoconutDeck its inks and 4-copy names", () => {
    expect(coconutDeckInput(arielSpectacularSingerCoconut)).toEqual({
      inkTypes: ["amber"],
      fourCopyCardNames: ["Ariel - Spectacular Singer"],
    });
  });
});

describe("withCoconuts: a match with Coconuts", () => {
  const filler = createMockCharacter({ id: "coco-glue-filler", name: "Filler", cost: 1 });

  function deckMaps() {
    const cardInstances: Record<string, string> = {};
    const owners: Record<string, string[]> = { [PLAYER_ONE]: [], [PLAYER_TWO]: [] };
    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      for (let index = 0; index < 20; index++) {
        const instanceId = `${playerId}-card-${index}`;
        cardInstances[instanceId] = filler.id;
        owners[playerId]!.push(instanceId);
      }
    }
    return { cardInstances, owners };
  }

  it("puts the Coconut in its player's command zone, outside the deck", () => {
    const input = deckMaps();
    const setup = withCoconuts({
      cardsMaps: input,
      coconuts: { [PLAYER_ONE]: arielSpectacularSingerCoconut },
    });
    // The input maps are left as they were.
    expect(input.owners[PLAYER_ONE]).toHaveLength(20);
    expect(setup.matchRules).toEqual({
      coconut: { cardIds: { [PLAYER_ONE]: "player_one-coconut" } },
    });

    const server = new LorcanaServer({
      seed: "coconut-glue",
      matchID: "coconut-glue-match",
      gameID: "coconut-glue-game",
      goingFirst: PLAYER_ONE as PlayerId,
      cardCatalog: createRecordCardCatalog("coconut-glue-cards", {
        [filler.id]: filler,
        ...setup.cardDefinitions,
      }),
      players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
      cardsMaps: setup.cardsMaps,
      matchRules: setup.matchRules,
    });
    const zones = (
      server.getState() as unknown as {
        ctx: { zones: { private: { zoneCards: Record<string, string[] | undefined> } } };
      }
    ).ctx.zones.private.zoneCards;
    expect(zones[`command:${PLAYER_ONE}`]).toEqual(["player_one-coconut"]);
    expect(zones[`deck:${PLAYER_ONE}`]).toHaveLength(20);
    expect(zones[`deck:${PLAYER_ONE}`]).not.toContain("player_one-coconut");
    expect(zones[`command:${PLAYER_TWO}`] ?? []).toHaveLength(0);
  });

  it("refuses an instance id that is already taken", () => {
    const input = deckMaps();
    input.cardInstances["player_one-coconut"] = filler.id;
    expect(() =>
      withCoconuts({ cardsMaps: input, coconuts: { [PLAYER_ONE]: arielSpectacularSingerCoconut } }),
    ).toThrow("already exists");
  });
});
