// Tinker Bell Coconut: "Whenever one of your other abilities or actions deals
// damage to an opposing character, deal 1 damage to that character." Its own
// damage is not "another" ability, so it never retriggers itself; challenge
// damage is not dealt by an ability or action.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from "./index";

const P3 = "player_three";

const tinker = createMockCharacter({
  id: "other-abilities-tinker",
  name: "Tinker",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      id: "other-abilities-tinker-1",
      name: "GIANT FAIRY",
      text: "Whenever one of your other abilities or actions deals damage to an opposing character, deal 1 damage to that character.",
      trigger: {
        event: "deal-damage",
        on: { controller: "opponent", cardType: "character" },
        timing: "whenever",
        sourceFilter: { sourceController: "you", otherAbilities: true },
      },
      effect: { type: "deal-damage", amount: 1, target: { ref: "trigger-subject" } },
    },
  ],
});

const pinger = createMockCharacter({
  id: "other-abilities-pinger",
  name: "Pinger",
  cost: 2,
  strength: 1,
  willpower: 5,
  abilities: [
    {
      type: "activated",
      id: "other-abilities-ping",
      name: "PING",
      text: "{E} - Deal 1 damage to chosen opposing character.",
      cost: { exert: true },
      effect: { type: "deal-damage", amount: 1, target: "CHOSEN_OPPOSING_CHARACTER" },
    },
  ],
});

const zap = createMockAction({
  id: "other-abilities-zap",
  name: "Zap",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: { type: "deal-damage", amount: 1, target: "CHOSEN_OPPOSING_CHARACTER" },
    },
  ],
});

const big = createMockCharacter({
  id: "other-abilities-big",
  name: "Big",
  cost: 5,
  strength: 1,
  willpower: 8,
});

function threePlayers(p1: object, p3: object) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

function resolveBag(g: LorcanaMultiplayerTestEngine): void {
  for (let i = 0; i < 20 && g.asPlayerOne().getBagEffects().length > 0; i += 1) {
    expect(g.asPlayerOne().resolveNextBag()).toBeSuccessfulCommand();
  }
  expect(g.asPlayerOne().getBagEffects()).toHaveLength(0);
}

describe('"your other abilities" trigger source filter', () => {
  it("adds 1 damage to another ability's damage and does not retrigger on its own", () => {
    const g = threePlayers(
      {
        play: [
          { card: tinker, isDrying: false },
          { card: pinger, isDrying: false },
        ],
      },
      { play: [{ card: big, isDrying: false }] },
    );
    const [bigId] = g.getCardInstanceIdsInZone("play", P3);
    expect(
      g.asPlayerOne().activateAbility(pinger, { ability: "PING", targets: [bigId!] }),
    ).toBeSuccessfulCommand();
    resolveBag(g);
    expect(g.asServer().getDamage(bigId!)).toBe(2);
  });

  it("adds 1 damage to an action's damage", () => {
    const g = threePlayers(
      { hand: [zap], inkwell: 1, play: [{ card: tinker, isDrying: false }] },
      { play: [{ card: big, isDrying: false }] },
    );
    const [bigId] = g.getCardInstanceIdsInZone("play", P3);
    expect(g.asPlayerOne().playCard(zap, { targets: [bigId!] })).toBeSuccessfulCommand();
    resolveBag(g);
    expect(g.asServer().getDamage(bigId!)).toBe(2);
  });

  it("ignores challenge damage", () => {
    const g = threePlayers(
      {
        play: [
          { card: tinker, isDrying: false },
          { card: pinger, isDrying: false },
        ],
      },
      { play: [{ card: big, isDrying: false, exerted: true }] },
    );
    const [bigId] = g.getCardInstanceIdsInZone("play", P3);
    expect(g.asPlayerOne().challenge(pinger, bigId!)).toBeSuccessfulCommand();
    resolveBag(g);
    expect(g.asServer().getDamage(bigId!)).toBe(1);
  });
});
