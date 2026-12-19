import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "#core";
import type { CharacterCard } from "@tcg/lorcana-types";
import type { AutomatedActionStrategy } from "./types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockSong,
} from "../testing";
import {
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  boardControlLoreRaceAutomatedActionStrategy,
} from "./default-strategy";
import {
  bestDeckAwareLoreRaceAutomatedActionStrategy,
  deckAwareLoreRaceAutomatedActionStrategy,
} from "./deck-aware-strategy";

// Adventurous (CR 8.16): "This character can't challenge" (8.16.2) and "You
// can't declare the end of your turn if this character is ready and can
// quest" (8.16.3); it may still be exerted to sing or use abilities (8.16.4).
// Cards encode it as a static `cant-challenge` + `must-quest` pair on SELF.
const adventurousSteps = [
  { type: "restriction", restriction: "cant-challenge", target: "SELF" },
  { type: "restriction", restriction: "must-quest", target: "SELF" },
] as const;

function createAdventurer(params: {
  id: string;
  lore: number;
  extraSteps?: readonly object[];
}): CharacterCard {
  return createMockCharacter({
    id: params.id,
    name: "Adventurer",
    cost: 1,
    strength: 0,
    willpower: 4,
    lore: params.lore,
    abilities: [
      {
        type: "static",
        effect: {
          type: "sequence",
          steps: [...adventurousSteps, ...(params.extraSteps ?? [])],
        },
      },
    ] as CharacterCard["abilities"],
  });
}

const bystander = createMockCharacter({
  id: "must-quest-bystander",
  name: "Bystander",
  cost: 2,
  strength: 3,
  willpower: 3,
  lore: 1,
});
const exertedOpponent = createMockCharacter({
  id: "must-quest-opponent",
  name: "Exerted Opponent",
  cost: 2,
  strength: 1,
  willpower: 2,
  lore: 1,
});

const strategies: [string, AutomatedActionStrategy | undefined][] = [
  ["default", undefined],
  ["deck-aware", deckAwareLoreRaceAutomatedActionStrategy],
  ["best deck-aware", bestDeckAwareLoreRaceAutomatedActionStrategy],
  ["board control", boardControlLoreRaceAutomatedActionStrategy],
  ["aggressive board control", aggressiveBoardControlLoreRaceAutomatedActionStrategy],
];

describe("automation: must-quest (Adventurous, CR 8.16)", () => {
  for (const [label, strategy] of strategies) {
    for (const lore of [0, 2]) {
      it(`${label} strategy quests with a ready must-quest character (lore ${lore}) before passing`, () => {
        const adventurer = createAdventurer({ id: `must-quest-adventurer-${lore}`, lore });
        const engine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [bystander, bystander],
            inkwell: 3,
            play: [
              { card: adventurer, isDrying: false },
              { card: bystander, isDrying: false },
            ],
            deck: 5,
          },
          { play: [{ card: exertedOpponent, isDrying: false, exerted: true }], deck: 5 },
        );
        const adventurerId = engine.asPlayerOne().getCard(adventurer).id as CardInstanceId;

        const results = [];
        for (let step = 0; step < 30 && engine.asServer().getTurnNumber() === 1; step++) {
          results.push(
            engine.asServer().takeAutomatedActionForCurrentActor(strategy ? { strategy } : {}),
          );
        }

        expect(engine.asServer().getTurnNumber()).toBe(2);
        expect(results.every((result) => result.blocked === undefined)).toBe(true);
        expect(results.every((result) => result.finalResult.success)).toBe(true);
        expect(results.map((result) => result.selectedCandidate)).toContainEqual({
          family: "quest",
          cardId: adventurerId,
        });
        expect(results.at(-1)?.fallbackTaken).toBe("passTurn");
      });
    }
  }

  it("CR 8.16.4: exerting the must-quest character to sing a song lets the turn end", () => {
    const adventurer = createAdventurer({ id: "must-quest-singer", lore: 2 });
    const song = createMockSong({
      id: "must-quest-song",
      name: "Adventure Song",
      cost: 1,
      text: "Gain 1 lore.",
      abilities: [
        { type: "action", effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" } },
      ],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [song], play: [{ card: adventurer, isDrying: false }], deck: 3 },
      { deck: 3 },
    );

    expect(engine.asPlayerOne().passTurn()).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().singSong(song, adventurer)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(adventurer)).toBe(true);
    expect(engine.asPlayerOne().getLore(PLAYER_ONE)).toBe(1);
    expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });

  it("a must-quest character that can't quest does not block the turn ending", () => {
    const adventurer = createAdventurer({
      id: "must-quest-cant-quest",
      lore: 2,
      extraSteps: [{ type: "restriction", restriction: "cant-quest", target: "SELF" }],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: adventurer, isDrying: false }], deck: 3 },
      { deck: 3 },
    );

    const result = engine.asServer().takeAutomatedActionForCurrentActor({});

    expect(result.blocked).toBeUndefined();
    expect(result.fallbackTaken).toBe("passTurn");
    expect(engine.asServer().getTurnNumber()).toBe(2);
  });
});
