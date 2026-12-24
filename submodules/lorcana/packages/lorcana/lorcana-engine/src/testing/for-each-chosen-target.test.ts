import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_TWO } from "./index";

const friend = (id: string) => createMockCharacter({ id, name: "Friend", cost: 1 });
const [friendA, friendB] = [friend("friend-a"), friend("friend-b")];
const foe = (id: string) =>
  createMockCharacter({ id, name: id, cost: 1, strength: 1, willpower: 9 });
const [foeA, foeB] = [foe("foe-a"), foe("foe-b")];
const chosen = {
  selector: "chosen",
  count: 1,
  owner: "opponent",
  zones: ["play"],
  cardTypes: ["character"],
};
const damage = (target: unknown) => ({ type: "deal-damage", amount: 1, target });
const forEachFriend = (effect: unknown) =>
  createMockAction({
    id: "for-each-friend",
    name: "For Each Friend",
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: {
          type: "for-each",
          counter: {
            type: "target-query",
            query: { selector: "all", owner: "you", zones: ["play"], cardType: "character" },
          },
          effect,
        },
      },
    ] as never,
  });

// Plan 307: "for each ..., [effect on] chosen character" asks once per repeat.
describe("a for-each effect with a chosen target", () => {
  const draw = { type: "draw", amount: 1, target: "CONTROLLER" };
  for (const [form, effect] of [
    ["written as a query", damage(chosen)],
    ["written by name", damage("CHOSEN_OPPOSING_CHARACTER")],
    ["in a sequence", { type: "sequence", steps: [draw, damage(chosen)] }],
    ["in a may", { type: "optional", chooser: "CONTROLLER", effect: damage(chosen) }],
  ] as const) {
    it(`asks again for a target ${form}`, () => {
      const action = forEachFriend(effect);
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [action], play: [friendA, friendB], deck: 9 },
        { play: [foeA, foeB] },
      );
      const player = engine.asPlayerOne();
      const foeId = (card: typeof foeA) => engine.findCardInstanceId(card, "play", PLAYER_TWO);
      const answers = form === "in a may" ? { resolveOptional: true } : {};
      // The first target comes with the play; the other repeat must still ask.
      expect(
        player.playCard(action, { ...answers, targets: [foeId(foeA)] }),
      ).toBeSuccessfulCommand();
      for (let i = 0; i < 4 && player.getPendingEffects().length > 0; i += 1) {
        const damaged = player.getCard(foeA).damage ?? 0;
        expect(
          player.resolveNextPending({
            ...answers,
            targets: [foeId(damaged > 0 ? foeB : foeA)],
          }),
        ).toBeSuccessfulCommand();
      }
      expect(player.getPendingEffects()).toHaveLength(0);
      expect(player.getCard(foeA).damage).toBe(1);
      expect(player.getCard(foeB).damage).toBe(1);
    });
  }

  it("does not ask when the target is fixed", () => {
    const action = forEachFriend(
      damage({
        selector: "all",
        count: "all",
        owner: "opponent",
        zones: ["play"],
        cardTypes: ["character"],
      }),
    );
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [action], play: [friendA, friendB] },
      { play: [foeA] },
    );
    expect(engine.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(engine.asPlayerOne().getCard(foeA).damage).toBe(2);
  });
});
