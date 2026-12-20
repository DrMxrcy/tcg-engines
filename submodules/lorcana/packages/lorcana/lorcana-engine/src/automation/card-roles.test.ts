// Exported per-card role tags (plan 120): the lookup equals the bot's own
// roles, and evasiveThreat comes from the Evasive keyword ability, not text.
import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type PlayerId } from "#core";
import { getAutomatedActionCardRoles } from "../index";
import { PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "../testing";
import { buildAutomatedActionDeckPlanningMetadata } from "./deck-profile";
import { createLorcanaMatchTemplate } from "./headless-match";

const flyer = createMockCharacter({
  id: "roles-flyer",
  name: "Roles Flyer",
  cost: 3,
  lore: 1,
  abilities: [{ type: "keyword", keyword: "Evasive", text: "Evasive" } as never],
});
const granter = createMockCharacter({
  id: "roles-granter",
  name: "Roles Granter",
  cost: 3,
  lore: 1,
  abilities: [
    {
      type: "static",
      name: "WINGS FOR ALL",
      text: "Your other characters gain Evasive.",
      effect: { type: "gain-keyword", keyword: "Evasive", target: "YOUR_OTHER_CHARACTERS" },
    } as never,
  ],
});
const early = createMockCharacter({ id: "roles-early", name: "Roles Early", cost: 1, lore: 1 });
const tempo = createMockCharacter({ id: "roles-tempo", name: "Roles Tempo", cost: 3, lore: 2 });
const late = createMockCharacter({ id: "roles-late", name: "Roles Late", cost: 7, lore: 1 });
const draw = createMockAction({
  id: "roles-draw",
  name: "Roles Draw",
  cost: 2,
  abilities: [
    { type: "action", effect: { type: "draw", amount: 2, target: "CONTROLLER" } } as never,
  ],
});
const ROSTER = [flyer, granter, early, tempo, late, draw];

describe("getAutomatedActionCardRoles", () => {
  it("returns the roles the bot's deck profiles use", () => {
    const catalog = createRecordCardCatalog(
      "roles",
      Object.fromEntries(ROSTER.map((card) => [card.id, card])),
    );
    const cards = ROSTER.flatMap((card) => [card.id, card.id, card.id, card.id]);
    const template = createLorcanaMatchTemplate({
      cardCatalog: catalog,
      decks: [PLAYER_ONE, PLAYER_TWO].map((playerId) => ({
        playerId: playerId as PlayerId,
        cards,
      })),
    });
    const server = template.createServer({ seed: "roles" });
    const metadata = buildAutomatedActionDeckPlanningMetadata({
      actorId: PLAYER_ONE as PlayerId,
      board: server.getBoard(),
      staticResources: template.staticResources,
    });
    for (const card of ROSTER) {
      expect(getAutomatedActionCardRoles(card)).toEqual(metadata.getDefinitionRoles(card.id));
    }
    expect(getAutomatedActionCardRoles(early)).toContain("earlyPlay");
    expect(getAutomatedActionCardRoles(late)).toContain("latePlay");
    expect(getAutomatedActionCardRoles(tempo)).toContain("tempoThreat");
    expect(getAutomatedActionCardRoles(draw)).toContain("drawEngine");
  });

  it("tags evasiveThreat from the Evasive keyword ability, not from card text", () => {
    expect(getAutomatedActionCardRoles(flyer)).toContain("evasiveThreat");
    expect(getAutomatedActionCardRoles(flyer)).toContain("mustAnswerThreat");
    // Grants Evasive to others: its text says Evasive, but it does not have it.
    expect(getAutomatedActionCardRoles(granter)).not.toContain("evasiveThreat");
    expect(getAutomatedActionCardRoles(granter)).not.toContain("mustAnswerThreat");
  });
});
