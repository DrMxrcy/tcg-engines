import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine } from "./index";

const song = createMockAction({
  id: "mode-song",
  name: "Mode Song",
  cost: 1,
  actionSubtype: "song",
  abilities: [],
});
const plainAction = createMockAction({
  id: "mode-action",
  name: "Mode Action",
  cost: 1,
  abilities: [],
});
const ally = createMockCharacter({
  id: "mode-ally",
  name: "Mode Ally",
  cost: 5,
  classifications: ["Ally"],
});

// Plan 308: a "choose one" mode that discards is offered by the same rule that
// decides which cards can be discarded.
describe("a choose-one mode that discards a card", () => {
  for (const [form, filter, fits, doesNotFit] of [
    ["a song (typed filter)", { type: "is-song" }, song, plainAction],
    ["a song (card type)", { cardType: "song" }, song, plainAction],
    ["a card that is no song", { notCardType: "song" }, plainAction, song],
    ["an action", { cardType: "action" }, song, ally],
    ["an Ally", { classification: "Ally" }, ally, song],
    ["a card that costs 2 or less", { maxCost: 2 }, song, ally],
  ] as const) {
    const action = createMockAction({
      id: "mode-choice",
      name: "Mode Choice",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "choice",
            chooser: "CONTROLLER",
            options: [
              { type: "discard", amount: 1, chosen: true, target: "CONTROLLER", filter },
              { type: "gain-lore", amount: 1, target: "CONTROLLER" },
              { type: "gain-lore", amount: 2, target: "CONTROLLER" },
            ],
          },
        },
      ] as never,
    });
    for (const [card, legal] of [
      [fits, true],
      [doesNotFit, false],
    ] as const) {
      it(`${form}: ${legal ? "" : "not "}offered with ${card.name} in hand`, () => {
        const engine = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [action, card] });
        const player = engine.asPlayerOne();
        expect(player.playCard(action)).toBeSuccessfulCommand();
        expect(player.getPendingEffects()[0]?.selectionContext).toMatchObject({
          kind: "choice-selection",
          options: [
            { index: 0, legal },
            { index: 1, legal: true },
            { index: 2, legal: true },
          ],
        });
        if (legal) {
          expect(player.resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
          if (player.getPendingEffects().length > 0) {
            expect(player.resolveNextPending({ targets: [card] })).toBeSuccessfulCommand();
          }
          expect(player.getCardZone(card)).toBe("discard");
        }
      });
    }
  }
});
