// "Can't ready at the start of their next turn" chosen for your own character:
// "their next turn" is the character's owner's, so it skips your next ready step.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { imStuck } from "../../002/actions/063-im-stuck";
import { loseTheWay } from "../../006/actions/063-lose-the-way";
import { theyNeverComeBack } from "../../008/actions/078-they-never-come-back";
import { imStuck as imStuckReprint } from "../../009/actions/063-im-stuck";
import { fragileAsAFlower } from "../../010/actions/065-fragile-as-a-flower";
import { potOfHoney } from "../../011/items/067-pot-of-honey";
import { kingOfHeartsMonarchOfWonderland } from "./057-king-of-hearts-monarch-of-wonderland";

const ally = createMockCharacter({ id: "own-ready-ally", name: "Ally", cost: 1, willpower: 3 });
const discarded = createMockAction({ id: "own-ready-discard", name: "Discarded", cost: 9 });

function setup(
  card: Parameters<LorcanaMultiplayerTestEngine["findCardInstanceId"]>[0],
  from: "play" | "hand",
) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    {
      play: [{ card: ally, exerted: true }, ...(from === "play" ? [card] : [])],
      hand: [...(from === "hand" ? [card] : []), discarded],
      inkwell: 10,
      deck: 9,
    } as never,
    { deck: 9 },
  );
  return { g, me: g.asPlayerOne(), allyId: g.findCardInstanceId(ally, "play", PLAYER_ONE) };
}

function expectStaysExertedForOneReadyStep(g: LorcanaMultiplayerTestEngine) {
  const round = () => {
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  };
  expect(g.isExerted(ally)).toBe(true);
  round();
  expect(g.isExerted(ally)).toBe(true);
  round();
  expect(g.isExerted(ally)).toBe(false);
}

describe("can't ready at the start of their next turn, on your own character", () => {
  for (const [name, card] of [
    ["King of Hearts - Monarch of Wonderland", kingOfHeartsMonarchOfWonderland],
    ["Pot of Honey", potOfHoney],
  ] as const) {
    it(name, () => {
      const { g, me, allyId } = setup(card, "play");
      expect(me.activateAbility(card, { targets: [allyId] })).toBeSuccessfulCommand();
      expectStaysExertedForOneReadyStep(g);
    });
  }

  for (const [name, card] of [
    ["They Never Come Back", theyNeverComeBack],
    ["I'm Stuck! (set 2)", imStuck],
    ["I'm Stuck! (set 9)", imStuckReprint],
    ["Fragile as a Flower", fragileAsAFlower],
  ] as const) {
    it(name, () => {
      const { g, me, allyId } = setup(card, "hand");
      expect(me.playCard(card, { targets: [allyId] })).toBeSuccessfulCommand();
      expectStaysExertedForOneReadyStep(g);
    });
  }

  it("Lose the Way", () => {
    const { g, me, allyId } = setup(loseTheWay, "hand");
    expect(me.playCard(loseTheWay, { targets: [allyId] })).toBeSuccessfulCommand();
    expect(me.resolvePendingEffect(loseTheWay, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(me.resolveNextPending({ targets: [discarded] })).toBeSuccessfulCommand();
    expectStaysExertedForOneReadyStep(g);
  });
});
