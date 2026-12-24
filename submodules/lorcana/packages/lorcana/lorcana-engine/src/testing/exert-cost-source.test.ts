import { describe, expect, it } from "bun:test";
import { createMockCharacter, createMockItem } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "./index";

const lore = { type: "gain-lore", amount: 1, target: "CONTROLLER" };
const ability = (cost: object) =>
  [{ type: "activated", name: "Together", cost, effect: lore }] as never;
const itemSource = (cost: object) =>
  createMockItem({ id: "exert-source", name: "Source", cost: 1, abilities: ability(cost) });
const characterSource = (cost: object) =>
  createMockCharacter({ id: "exert-source", name: "Source", cost: 1, abilities: ability(cost) });
const item = createMockItem({ id: "exert-helper", name: "Helper", cost: 1 });
const character = createMockCharacter({ id: "exert-helper", name: "Helper", cost: 1 });

// Plan 310: every {E} in a cost needs its own ready card.
describe("an ability that exerts its card and another one", () => {
  for (const [kind, source, helper, key] of [
    ["item", itemSource, item, "exertItems"],
    ["character", characterSource, character, "exertCharacters"],
  ] as const) {
    it(`the ${kind} itself can't pay the second exert`, () => {
      const card = source({ exert: true, [key]: 1 });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [card, helper] });
      const player = engine.asPlayerOne();
      expect(
        player.activateAbility(card, { costs: { [key]: [card] } }),
      ).not.toBeSuccessfulCommand();
      expect(player.isExerted(card)).toBe(false);
      expect(player.activateAbility(card, { costs: { [key]: [helper] } })).toBeSuccessfulCommand();
      expect(player.isExerted(card)).toBe(true);
      expect(player.isExerted(helper)).toBe(true);
      expect(engine.getLore(PLAYER_ONE)).toBe(1);
    });

    it(`without another ${kind} the ability can't be used`, () => {
      const card = source({ exert: true, [key]: 1 });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [card] });
      const player = engine.asPlayerOne();
      expect(player.activateAbility(card)).not.toBeSuccessfulCommand();
      expect(
        player.getAvailableMoves().find((move) => move.moveId === "activateAbility")
          ?.selectableCardIds ?? [],
      ).toEqual([]);
      expect(engine.getLore(PLAYER_ONE)).toBe(0);
    });

    it(`the ${kind} can pay when the ability has no {E} of its own`, () => {
      const card = source({ [key]: 1 });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [card] });
      const player = engine.asPlayerOne();
      expect(player.activateAbility(card, { costs: { [key]: [card] } })).toBeSuccessfulCommand();
      expect(player.isExerted(card)).toBe(true);
    });
  }
});
