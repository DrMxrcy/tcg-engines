import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { mickeyMouseMinnieMouseAdventuringDuo } from "../../013/characters/099-mickey-mouse-minnie-mouse-adventuring-duo";
import { retroEvolutionDevice } from "./100-retro-evolution-device";

const inkReserve = createMockCharacter({
  id: "retro-evolution-device-ink-reserve",
  name: "Ink Reserve",
  cost: 1,
});

const sacrificialIntern = createMockCharacter({
  id: "retro-evolution-device-sacrificial-intern",
  name: "Sacrificial Intern",
  cost: 1,
});

const evolvedChampion = createMockCharacter({
  id: "retro-evolution-device-evolved-champion",
  name: "Evolved Champion",
  cost: 3,
});

const oversizedEvolution = createMockCharacter({
  id: "retro-evolution-device-oversized-evolution",
  name: "Oversized Evolution",
  cost: 4,
});

describe("Retro Evolution Device", () => {
  it("banishes your chosen character and plays an eligible character for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [retroEvolutionDevice, sacrificialIntern],
      hand: [evolvedChampion],
      inkwell: [inkReserve],
    });
    const banishId = testEngine.findCardInstanceId(sacrificialIntern, "play", PLAYER_ONE);
    const playId = testEngine.findCardInstanceId(evolvedChampion, "hand", PLAYER_ONE);

    const result = testEngine.asPlayerOne().activateAbility(retroEvolutionDevice, {
      effectSelections: {
        effectBanishCharacterIds: [banishId],
        effectPlayCardFromHandIds: [playId],
      },
    });

    expect(result).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(retroEvolutionDevice)).toBe("play");
    expect(testEngine.asPlayerOne().isExerted(retroEvolutionDevice)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(sacrificialIntern)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(evolvedChampion)).toBe("play");
  });

  it("does not play a character whose cost is greater than the banished character cost plus 2", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [retroEvolutionDevice, sacrificialIntern],
      hand: [oversizedEvolution],
      inkwell: [inkReserve],
    });
    const banishId = testEngine.findCardInstanceId(sacrificialIntern, "play", PLAYER_ONE);
    const playId = testEngine.findCardInstanceId(oversizedEvolution, "hand", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(retroEvolutionDevice, {
        effectSelections: {
          effectBanishCharacterIds: [banishId],
          effectPlayCardFromHandIds: [playId],
        },
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(testEngine.asPlayerOne().isExerted(retroEvolutionDevice)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(sacrificialIntern)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(oversizedEvolution)).toBe("hand");
    expect(testEngine.asServer().getState().ctx.priority.pendingChoice).toBeUndefined();
  });
});

describe("Retro Evolution Device - paying for TURN INTO DINOSAUR", () => {
  const opposingCharacter = createMockCharacter({
    id: "retro-evolution-device-opposing-character",
    name: "Opposing Character",
    cost: 1,
  });

  it("cannot banish an opposing character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [retroEvolutionDevice, sacrificialIntern],
        hand: [evolvedChampion],
        inkwell: [inkReserve],
      },
      { play: [opposingCharacter] },
    );
    const opposingId = testEngine.findCardInstanceId(opposingCharacter, "play", PLAYER_TWO);
    const playId = testEngine.findCardInstanceId(evolvedChampion, "hand", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(retroEvolutionDevice, {
        effectSelections: {
          effectBanishCharacterIds: [opposingId],
          effectPlayCardFromHandIds: [playId],
        },
      }),
    ).not.toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().getCardZone(opposingCharacter)).toBe("play");
    expect(testEngine.asPlayerOne().getCardZone(evolvedChampion)).toBe("hand");
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
    expect(testEngine.asPlayerOne().isExerted(retroEvolutionDevice)).toBe(false);
  });

  it.each([
    { name: "without 1 ink", inkwell: 0, exerted: false },
    { name: "while already exerted", inkwell: 1, exerted: true },
  ])("cannot be used $name", ({ inkwell, exerted }: { inkwell: number; exerted: boolean }) => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: retroEvolutionDevice, exerted }, sacrificialIntern],
      hand: [evolvedChampion],
      inkwell,
    });
    const banishId = testEngine.findCardInstanceId(sacrificialIntern, "play", PLAYER_ONE);
    const playId = testEngine.findCardInstanceId(evolvedChampion, "hand", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(retroEvolutionDevice, {
        effectSelections: {
          effectBanishCharacterIds: [banishId],
          effectPlayCardFromHandIds: [playId],
        },
      }),
    ).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(sacrificialIntern)).toBe("play");
    expect(testEngine.asPlayerOne().getCardZone(evolvedChampion)).toBe("hand");
  });

  // The banish is printed before the dash, so it is a cost (CR 4.4.1), and a cost
  // must be paid in full (CR 1.5.3, 4.4.3.4).
  it("cannot be used with no character of yours to banish", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [retroEvolutionDevice], hand: [evolvedChampion], inkwell: 1 },
      { play: [opposingCharacter] },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(retroEvolutionDevice),
    ).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
    expect(testEngine.asPlayerOne().isExerted(retroEvolutionDevice)).toBe(false);
  });
});

// Judges, 2026-07-24: the hand is private, so the player may name no card. Plan 396.
describe("Retro Evolution Device - playing nothing", () => {
  const setup = () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [retroEvolutionDevice, sacrificialIntern],
      hand: [evolvedChampion],
      inkwell: [inkReserve],
      deck: 2,
    });
    return {
      game,
      one: game.asPlayerOne(),
      intern: game.findCardInstanceId(sacrificialIntern, "play", PLAYER_ONE),
    };
  };
  type Intern = ReturnType<typeof setup>["intern"];
  const expectNothingPlayed = ({ one, game }: ReturnType<typeof setup>) => {
    expect(one.getCardZone(sacrificialIntern)).toBe("discard");
    expect(one.getCardZone(evolvedChampion)).toBe("hand");
    expect(one.isExerted(retroEvolutionDevice)).toBe(true);
    expect(one).toHavePendingEffectCount(0);
    expect(game.asServer().getState().ctx.priority.pendingChoice).toBeUndefined();
  };

  it.each([
    { name: "only the banish named", play: undefined },
    { name: "an empty list of cards to play", play: [] as Intern[] },
  ])("$name", ({ play }: { play?: Intern[] }) => {
    const ctx = setup();
    expect(
      ctx.one.activateAbility(retroEvolutionDevice, {
        effectSelections: {
          effectBanishCharacterIds: [ctx.intern],
          ...(play ? { effectPlayCardFromHandIds: play } : {}),
        },
      }),
    ).toBeSuccessfulCommand();
    expect(ctx.one.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
    expectNothingPlayed(ctx);
  });

  // The interaction view and the simulator decline with an empty list.
  it("an empty list answers the prompt with nothing", () => {
    const ctx = setup();
    expect(
      ctx.one.activateAbility(retroEvolutionDevice, {
        effectSelections: { effectBanishCharacterIds: [ctx.intern] },
      }),
    ).toBeSuccessfulCommand();
    expect(ctx.one.resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
    expectNothingPlayed(ctx);
  });

  it("still needs a character of yours to banish", () => {
    const ctx = setup();
    const champion = ctx.game.findCardInstanceId(evolvedChampion, "hand", PLAYER_ONE);
    expect(
      ctx.one.activateAbility(retroEvolutionDevice, {
        effectSelections: { effectPlayCardFromHandIds: [champion] },
      }),
    ).not.toBeSuccessfulCommand();
    expect(ctx.one.getCardZone(evolvedChampion)).toBe("hand");
  });
});

// RAV_Kyle, Weekly Lorecast 2026-07-09: a cost whose banish is replaced is still paid. Plan 398.
describe("Retro Evolution Device - the banish of the cost is replaced", () => {
  const costNine = createMockCharacter({ id: "retro-cost-nine", name: "Cost Nine", cost: 9 });
  const costTen = createMockCharacter({ id: "retro-cost-ten", name: "Cost Ten", cost: 10 });

  it.each([
    { cost: 9, card: costNine, zone: "play" },
    { cost: 10, card: costTen, zone: "hand" },
  ])(
    "a cost 7 character allows up to 9: cost $cost ends in $zone",
    ({ card, zone }: { card: typeof costNine; zone: string }) => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [retroEvolutionDevice, mickeyMouseMinnieMouseAdventuringDuo],
        hand: [card],
        inkwell: [inkReserve],
        deck: 2,
      });
      const duo = game.findCardInstanceId(mickeyMouseMinnieMouseAdventuringDuo, "play", PLAYER_ONE);
      const played = game.findCardInstanceId(card, "hand", PLAYER_ONE);
      expect(
        game.asPlayerOne().activateAbility(retroEvolutionDevice, {
          effectSelections: {
            effectBanishCharacterIds: [duo],
            effectPlayCardFromHandIds: [played],
          },
        }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getCardZone(duo)).toBe("inkwell");
      expect(game.asPlayerOne().getCardZone(played)).toBe(zone);
    },
  );
});
