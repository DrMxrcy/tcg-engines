import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "./index";

const below = createMockItem({ id: "early-scry-below", name: "Below", cost: 1 });
const top = createMockItem({ id: "early-scry-top", name: "Top", cost: 1 });

const scry = {
  type: "scry" as const,
  amount: 2,
  target: "CONTROLLER" as const,
  destinations: [
    { zone: "hand" as const, min: 1, max: 1 },
    { zone: "inkwell" as const, min: 1, max: 1, facedown: true, exerted: true },
  ],
};
const draw = { type: "draw" as const, amount: 1, target: "CONTROLLER" as const };

const wrapped = {
  optional: { type: "optional" as const, chooser: "CONTROLLER" as const, effect: scry },
  sequence: { type: "sequence" as const, steps: [scry, draw] },
  choice: { type: "choice" as const, options: [scry, draw] },
  or: { type: "or" as const, options: [scry, draw] },
};
const answers = {
  optional: { resolveOptional: true },
  sequence: {},
  choice: { choiceIndex: 0 },
  or: { choiceIndex: 0 },
};
// Skips the printed "one into your hand" minimum.
const early = [{ zone: "inkwell" as const, cards: [top] }];

function expectNothingPlaced(engine: LorcanaMultiplayerTestEngine) {
  expect(engine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([below.id, top.id]);
  expect(engine.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(1);
}

// Plan 288: a look inside another effect must be shown before its cards are placed.
describe("cards are not placed before a nested look showed them", () => {
  for (const shape of ["optional", "sequence", "choice", "or"] as const) {
    it(`refuses early destinations through resolveBag (${shape})`, () => {
      const source = createMockCharacter({
        id: `early-scry-quester-${shape}`,
        name: "Quester",
        cost: 1,
        abilities: [
          {
            id: "early-1",
            type: "triggered",
            trigger: { event: "quest", timing: "whenever", on: "SELF" },
            effect: wrapped[shape],
          } as never,
        ],
      });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: source, isDrying: false }],
        inkwell: 1,
        deck: [below, top],
      });
      const player = engine.asPlayerOne();
      expect(player.quest(source)).toBeSuccessfulCommand();
      const [bagItem] = player.getBagEffects();
      if (bagItem) {
        const result = player.resolveBag(bagItem.id, { ...answers[shape], destinations: early });
        expect(result.success).toBe(false);
        // A decline flag does not let them through either.
        const withDecline = { ...answers[shape], resolveOptional: false, destinations: early };
        expect(player.resolveBag(bagItem.id, withDecline).success).toBe(false);
        expectNothingPlaced(engine);
        expect(player.resolveBag(bagItem.id, answers[shape])).toBeSuccessfulCommand();
      }
      // The look itself keeps its printed minimums.
      expect(player.resolveNextPending({ destinations: early }).success).toBe(false);
      expectNothingPlaced(engine);
      expect(
        player.resolveNextPending({
          destinations: [
            { zone: "hand", cards: [below] },
            { zone: "inkwell", cards: [top] },
          ],
        }),
      ).toBeSuccessfulCommand();
      expect(player.getCardZone(below)).toBe("hand");
      expect(player.getCardZone(top)).toBe("inkwell");
    });

    it(`refuses early destinations through playCard (${shape})`, () => {
      const source = createMockAction({
        id: `early-scry-action-${shape}`,
        name: "Look",
        cost: 1,
        abilities: [{ type: "action", effect: wrapped[shape] } as never],
      });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [source],
        inkwell: 1,
        deck: [below, top],
      });
      const player = engine.asPlayerOne();
      expect(player.playCard(source, { ...answers[shape], destinations: early }).success).toBe(
        false,
      );
      expect(player.getCardZone(source)).toBe("hand");
      expectNothingPlaced(engine);
    });
  }

  it("refuses early destinations through resolveEffect", () => {
    const source = createMockAction({
      id: "early-scry-resolve-effect",
      name: "Look",
      cost: 1,
      abilities: [{ type: "action", effect: wrapped.optional } as never],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [source],
      inkwell: 1,
      deck: [below, top],
    });
    const player = engine.asPlayerOne();
    expect(player.playCard(source)).toBeSuccessfulCommand();
    expect(player.resolveNextPending({ resolveOptional: true, destinations: early }).success).toBe(
      false,
    );
    expectNothingPlaced(engine);
    expect(player.resolveNextPending({ resolveOptional: true })).toBeSuccessfulCommand();
    expect(player.getPendingEffects()).toHaveLength(1);
    expect(player.resolveNextPending({ destinations: early }).success).toBe(false);
    expectNothingPlaced(engine);
  });
});
