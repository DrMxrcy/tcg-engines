import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";

// CR 1.8.1.4 + 1.8.4: every character with damage >= Willpower is banished in ONE game state check, simultaneously.
// CR 7.7.3.1: each triggered ability whose condition is met is added to the bag.
const sweep = createMockAction({
  id: "x3-sweep",
  name: "X3 Sweep",
  cost: 2,
  abilities: [
    {
      type: "action",
      effect: {
        type: "deal-damage",
        amount: 2,
        target: { selector: "all", count: "all", owner: "opponent", zones: ["play"], cardTypes: ["character"] },
      },
    },
  ],
});
const victim = (n: number) =>
  createMockCharacter({
    id: "x3-v" + n,
    name: "X3 Victim " + n,
    cost: 1,
    willpower: 2,
    abilities: [
      { id: "x3-v" + n + "-self", type: "triggered", trigger: { event: "banish", on: "SELF", timing: "when" }, effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" } },
    ],
  });
const [v1, v2, v3] = [victim(1), victim(2), victim(3)] as const;
const watcher = createMockCharacter({
  id: "x3-watch",
  name: "X3 Watcher",
  cost: 1,
  willpower: 5,
  abilities: [
    { id: "x3-watch-other", type: "triggered", trigger: { event: "banish", on: "YOUR_OTHER_CHARACTERS", timing: "whenever" }, effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" } },
  ],
});
const survivor = createMockCharacter({ id: "x3-surv", name: "X3 Survivor", cost: 1, willpower: 3 });

describe("Lethal sweep: several characters reach damage >= willpower from one effect", () => {
  it("banishes all at once; every banish trigger (self + 'one of your other characters') fires per victim", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [sweep], inkwell: 2, deck: 3 },
      { play: [v1, v2, v3, watcher, survivor], deck: 3 },
    );
    // controls: board set up; nothing banished yet; no triggers pending
    for (const c of [v1, v2, v3, watcher, survivor]) expect(t.asPlayerTwo().getCardZone(c)).toBe("play");
    expect(t.asPlayerOne().getBagCount()).toBe(0);
    expect(t.getLore(PLAYER_TWO)).toBe(0);

    expect(t.asPlayerOne().playCard(sweep)).toBeSuccessfulCommand();

    // 2 damage banishes the three willpower-2 characters, not willpower 5 / 3
    for (const c of [v1, v2, v3]) expect(t.asPlayerTwo().getCardZone(c)).toBe("discard");
    expect(t.asPlayerTwo().getCardZone(watcher)).toBe("play");
    expect(t.asPlayerTwo().getCardZone(survivor)).toBe("play");
    expect(t.asPlayerTwo().getDamage(watcher)).toBe(2);
    expect(t.asPlayerTwo().getDamage(survivor)).toBe(2);

    // 3 self triggers + 3 "other character banished" triggers
    expect(t.asPlayerOne().getBagCount()).toBe(6);
    t.asPlayerTwo().resolveAllBagEffects();
    expect(t.asPlayerOne().getBagCount()).toBe(0);
    expect(t.getLore(PLAYER_TWO)).toBe(6);
  });
});
