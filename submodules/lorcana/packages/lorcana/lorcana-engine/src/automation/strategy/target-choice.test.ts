// Plan 419: an effect that may be aimed at any character is aimed at the right side.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
  type TestFixtureCardEntry,
} from "../../testing";
import { bestDeckAwareLoreRaceAutomatedActionStrategy } from "../deck-aware-strategy";
import {
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  boardControlLoreRaceAutomatedActionStrategy,
} from "../default-strategy";

const mine = createMockCharacter({
  id: "aim-mine",
  name: "A Mine",
  cost: 3,
  strength: 3,
  willpower: 4,
  lore: 1,
});
const mineTired = createMockCharacter({
  id: "aim-tired",
  name: "B Mine",
  cost: 3,
  strength: 3,
  willpower: 4,
  lore: 1,
});
const small = createMockCharacter({
  id: "aim-small",
  name: "C Small",
  cost: 2,
  strength: 2,
  willpower: 2,
  lore: 1,
});
const big = createMockCharacter({
  id: "aim-big",
  name: "D Big",
  cost: 6,
  strength: 4,
  willpower: 6,
  lore: 3,
});

const chosen = {
  selector: "chosen",
  count: 1,
  owner: "any",
  zones: ["play"],
  cardTypes: ["character"],
} as const;

const effects = {
  banish: { type: "banish", target: chosen },
  damage: { type: "deal-damage", amount: 2, target: chosen },
  bounce: { type: "return-to-hand", target: chosen },
  exert: { type: "exert", target: chosen },
  weaken: {
    type: "modify-stat",
    stat: "strength",
    modifier: -2,
    duration: "this-turn",
    target: chosen,
  },
  inkwell: { type: "put-into-inkwell", source: "chosen-character", target: chosen },
  strengthen: {
    type: "modify-stat",
    stat: "strength",
    modifier: 2,
    duration: "this-turn",
    target: chosen,
  },
  ready: { type: "ready", target: chosen },
  protect: {
    type: "restriction",
    restriction: "cant-be-challenged",
    duration: "this-turn",
    target: chosen,
  },
} as const;
type EffectName = keyof typeof effects;

const expected: Record<EffectName, string> = {
  banish: "D Big",
  damage: "C Small",
  bounce: "D Big",
  exert: "D Big",
  weaken: "D Big",
  inkwell: "D Big",
  strengthen: "A Mine",
  ready: "B Mine",
  protect: "Mine",
};

type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];
type Play = NonNullable<NonNullable<Fixture>["play"]>;

const ready = (card: TestFixtureCardEntry) => ({ card, isDrying: false }) as TestFixtureCardEntry;
const ownCards = [ready(mine), { card: mineTired, isDrying: false, exerted: true }] as Play;

function actionWith(name: EffectName) {
  return createMockAction({
    id: `aim-action-${name}`,
    name: "Aimed Action",
    cost: 2,
    text: name,
    abilities: [{ type: "action", effect: effects[name] as never }],
  });
}

function characterWith(name: EffectName, optional = false) {
  const effect = optional
    ? { type: "optional", chooser: "CONTROLLER", effect: effects[name] }
    : effects[name];
  return createMockCharacter({
    id: `aim-character-${name}-${optional}`,
    name: "Z Source",
    cost: 2,
    strength: 1,
    willpower: 1,
    lore: 1,
    abilities: [
      {
        id: "aim-1",
        type: "triggered",
        text: name,
        trigger: { event: "play", on: "SELF", timing: "when" },
        effect: effect as never,
      },
    ],
  });
}

for (const strategy of [
  boardControlLoreRaceAutomatedActionStrategy,
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  bestDeckAwareLoreRaceAutomatedActionStrategy,
]) {
  describe(`${strategy.name}: targets`, () => {
    /** The moves the strategy makes this turn: "family target", with "declines" for a refused "you may". */
    function playTurn(hand: NonNullable<Fixture>["hand"], opposing: Play): string[] {
      const server = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 5, inkwell: 2, hand, play: ownCards },
        { deck: 5, play: opposing },
      ).asServer();
      const turn = server.getTurnNumber();
      const moves: string[] = [];
      for (let step = 0; step < 10 && server.getTurnNumber() === turn; step += 1) {
        const { selectedCandidate: move } = server.takeAutomatedActionForCurrentActor({ strategy });
        if (move) {
          const targets = "targets" in move ? (move.targets ?? []) : [];
          const names = targets.map((id) => server.getBoard().cards[String(id)]?.fullName);
          const declines = "resolveOptional" in move && move.resolveOptional === false;
          moves.push([move.family, ...names, ...(declines ? ["declines"] : [])].join(" "));
        }
      }
      return moves;
    }

    for (const name of Object.keys(effects) as EffectName[]) {
      it(`aims "${name}" at the right character, from an action and from a trigger`, () => {
        const opposing = [small, big] as Play;
        const fromAction = playTurn([actionWith(name)], opposing);
        expect(fromAction.find((move) => move.startsWith("playCard"))).toContain(expected[name]);
        const fromTrigger = playTurn([characterWith(name)], opposing);
        expect(fromTrigger.find((move) => move.startsWith("resolveBag"))).toContain(expected[name]);
      });
    }

    it("keeps a banish action in hand when only its own characters could be banished", () => {
      const moves = playTurn([actionWith("banish")], []);
      expect(moves.filter((move) => move.startsWith("playCard"))).toEqual([]);
    });

    it("declines a banish it may refuse when only its own characters could be banished", () => {
      const moves = playTurn([characterWith("banish", true)], []);
      expect(moves.find((move) => move.startsWith("resolveBag"))).toBe("resolveBag declines");
    });

    it("accepts the same banish when an opposing character can be banished", () => {
      const moves = playTurn([characterWith("banish", true)], [big] as Play);
      expect(moves.find((move) => move.startsWith("resolveBag"))).toBe("resolveBag D Big");
    });

    it("answers a banish it must carry out with its least valuable character", () => {
      const moves = playTurn([characterWith("banish")], []);
      expect(moves.find((move) => move.startsWith("resolveBag"))).toBe("resolveBag Z Source");
    });
  });
}
