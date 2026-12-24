import { describe, expect, it } from "bun:test";
import type { ActionCard } from "@tcg/lorcana-types";
import {
  createMockAction,
  createMockCharacter,
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
} from "@tcg/lorcana-engine/testing";
import { pawpsicle } from "./002/items/169-pawpsicle";
import { megabot } from "./006/items/098-megabot";
import { baymaxsHealthcareChip } from "./006/items/166-baymaxs-healthcare-chip";
import { hiddenTrap } from "./011/items/170-hidden-trap";

const healthy = createMockCharacter({ id: "mode-healthy", name: "Healthy", cost: 2 });
const robot = createMockCharacter({
  id: "mode-robot",
  name: "Robot",
  cost: 2,
  willpower: 5,
  classifications: ["Robot"],
});
const modes = (type: "or" | "choice") => ({
  type,
  options: [
    { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    {
      type: "banish",
      target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["item"] },
    },
    { type: "draw", amount: 1, target: "CONTROLLER" },
  ],
});
const action = (id: string, effect: object): ActionCard =>
  createMockAction({
    id,
    name: id,
    cost: 1,
    abilities: [{ type: "action", effect }] as never,
  });

// Plan 296: only a printed, legal mode can be sent along with the move.
describe("the mode sent with a move", () => {
  const items = { megabot, hiddenTrap } as const;
  for (const [name, item] of Object.entries(items)) {
    it(`${name} refuses a mode that isn't printed or isn't legal`, () => {
      const setup = (withCharacter: boolean) =>
        LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [item], deck: 2 },
          {
            play: [pawpsicle, robot, ...(withCharacter ? [{ card: robot, damage: 1 }] : [])],
            deck: 2,
          },
        );
      const engine = setup(true);
      const activate = (choiceIndex: number) =>
        engine.asPlayerOne().activateAbility(item, { choiceIndex });
      for (const choiceIndex of [99, 2, -1, 0.5]) {
        expect(activate(choiceIndex).success).toBe(false);
      }
      expect(engine.asPlayerOne().getCardZone(item)).toBe("play");
      expect(engine.asPlayerOne().isExerted(item)).toBe(false);
      expect(activate(1)).toBeSuccessfulCommand();
    });
  }

  it("refuses an unknown mode inside a condition, for any chosen target", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [baymaxsHealthcareChip, { card: robot, damage: 3 }],
      deck: 2,
    });
    const one = engine.asPlayerOne();
    expect(one.activateAbility(baymaxsHealthcareChip, { choiceIndex: 2 }).success).toBe(false);
    expect(one.isExerted(baymaxsHealthcareChip)).toBe(false);
    expect(one.activateAbility(baymaxsHealthcareChip, { choiceIndex: 1 })).toBeSuccessfulCommand();
  });

  for (const type of ["or", "choice"] as const) {
    const direct = action(`direct-${type}`, modes(type));
    const nested = action(`nested-${type}`, {
      type: "sequence",
      steps: [{ type: "gain-lore", amount: 1, target: "CONTROLLER" }, modes(type)],
    });
    const plain = action("no-modes", { type: "gain-lore", amount: 1, target: "CONTROLLER" });

    it(`a played card with "${type}" refuses modes that aren't printed or legal`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [direct, nested, plain, healthy],
        inkwell: 3,
        deck: 3,
      });
      const one = engine.asPlayerOne();
      for (const card of [direct, nested, plain]) {
        for (const choiceIndex of [99, 3, -1]) {
          expect(one.playCard(card, { choiceIndex }).success).toBe(false);
        }
      }
      expect(one.playCard(plain, { choiceIndex: 0 }).success).toBe(false);
      // No item is in play to banish.
      expect(one.playCard(direct, { choiceIndex: 1 }).success).toBe(false);
      expect(one.getAvailableInk(PLAYER_ONE)).toBe(3);

      expect(one.playCard(direct, { choiceIndex: 0 })).toBeSuccessfulCommand();
      expect(one.getLore(PLAYER_ONE)).toBe(1);
      expect(one.playCard(nested, { choiceIndex: 0 })).toBeSuccessfulCommand();
      expect(one.getLore(PLAYER_ONE)).toBe(3);
      expect(one.playCard(plain)).toBeSuccessfulCommand();
    });

    it(`a "${type}" further on asks again when the mode sent ahead is illegal there`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [nested],
        inkwell: 1,
        deck: 3,
      });
      const one = engine.asPlayerOne();
      // No item is in play to banish.
      expect(one.playCard(nested, { choiceIndex: 1 })).toBeSuccessfulCommand();
      expect(one.getLore(PLAYER_ONE)).toBe(1);
      expect(one.getPendingEffects()).toHaveLength(1);
      expect(one.resolveNextPending({ choiceIndex: 1 }).success).toBe(false);
      expect(one.resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
      expect(one.getLore(PLAYER_ONE)).toBe(2);
      expect(one.getPendingEffects()).toHaveLength(0);
    });

    it(`a played card with "${type}" still asks for the mode when none is sent`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [nested],
        inkwell: 1,
        deck: 3,
      });
      const one = engine.asPlayerOne();
      expect(one.playCard(nested)).toBeSuccessfulCommand();
      expect(one.resolveNextPending({ choiceIndex: 99 }).success).toBe(false);
      expect(one.resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
      expect(one.getLore(PLAYER_ONE)).toBe(2);
    });
  }
});
