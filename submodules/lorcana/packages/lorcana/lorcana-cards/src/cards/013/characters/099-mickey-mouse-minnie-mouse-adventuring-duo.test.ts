// Rules grounding: CR 2.2.0 5.1.1.7, 8.10.4.2, 8.10.6-8.10.8.3.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { mickeyMouseMinnieMouseAdventuringDuo } from "./099-mickey-mouse-minnie-mouse-adventuring-duo";

const mickeyBase = createMockCharacter({
  id: "mickey-minnie-adventuring-duo-mickey-base",
  name: "Mickey Mouse",
  cost: 2,
});

const minnieBase = createMockCharacter({
  id: "mickey-minnie-adventuring-duo-minnie-base",
  name: "Minnie Mouse",
  cost: 2,
});

const banishChosenCharacter = createMockAction({
  id: "mickey-minnie-adventuring-duo-banish-action",
  name: "Banish Chosen Character",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "banish",
        target: {
          selector: "chosen",
          count: 1,
          cardTypes: ["character"],
          zones: ["play"],
        },
      },
    },
  ],
});

describe("Mickey Mouse & Minnie Mouse - Adventuring Duo", () => {
  it("duo shifts onto one Mickey Mouse and one Minnie Mouse", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseMinnieMouseAdventuringDuo],
      play: [mickeyBase, minnieBase],
      inkwell: 0,
    });
    const mickeyTarget = testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieTarget = testEngine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, {
        cost: {
          cost: "shift",
          shiftTarget: mickeyTarget,
          additionalShiftTargets: [minnieTarget],
        },
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(mickeyMouseMinnieMouseAdventuringDuo)).toBe("play");
    expect(testEngine.getCardsUnder(mickeyMouseMinnieMouseAdventuringDuo)).toHaveLength(2);
  });

  it("cannot use one dual-named character to satisfy both Duo Shift targets", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseMinnieMouseAdventuringDuo],
      play: [mickeyMouseMinnieMouseAdventuringDuo],
      inkwell: 0,
    });
    const shiftTarget = testEngine.findCardInstanceId(
      mickeyMouseMinnieMouseAdventuringDuo,
      "play",
      PLAYER_ONE,
    );

    expect(
      testEngine.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, {
        cost: { cost: "shift", shiftTarget },
      }),
    ).not.toBeSuccessfulCommand();
  });

  it("surfaces both Duo Shift targets as selectable shift options", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseMinnieMouseAdventuringDuo],
      play: [mickeyBase, minnieBase],
      inkwell: 0,
    });
    const player = testEngine.asPlayerOne();
    const duoCardId = testEngine.findCardInstanceId(
      mickeyMouseMinnieMouseAdventuringDuo,
      "hand",
      PLAYER_ONE,
    );
    const mickeyTarget = testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieTarget = testEngine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(player.getShiftPlayDisabledReason(duoCardId)).toBeNull();
    expect(
      player.getAvailableMoves().find((move) => move.moveId === "shiftCard")?.selectableCardIds,
    ).toContain(duoCardId);
    expect(player.getMoveOptions("shiftCard", duoCardId)).toEqual(
      expect.arrayContaining([
        { kind: "card", cardId: mickeyTarget },
        { kind: "card", cardId: minnieTarget },
      ]),
    );
  });

  it("is drying when either Duo Shift target is drying", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseMinnieMouseAdventuringDuo],
      play: [
        { card: mickeyBase, isDrying: false },
        { card: minnieBase, isDrying: true },
      ],
      inkwell: 0,
    });
    const mickeyTarget = testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieTarget = testEngine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, {
        cost: {
          cost: "shift",
          shiftTarget: mickeyTarget,
          additionalShiftTargets: [minnieTarget],
        },
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().quest(mickeyMouseMinnieMouseAdventuringDuo).success).toBe(
      false,
    );
  });

  it("retains the damage from both Duo Shift targets", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseMinnieMouseAdventuringDuo],
      play: [
        { card: mickeyBase, damage: 1 },
        { card: minnieBase, damage: 2 },
      ],
      inkwell: 0,
    });
    const mickeyTarget = testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieTarget = testEngine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, {
        cost: {
          cost: "shift",
          shiftTarget: mickeyTarget,
          additionalShiftTargets: [minnieTarget],
        },
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asServer().getCard(mickeyMouseMinnieMouseAdventuringDuo).damage).toBe(3);
  });

  it("goes to the inkwell facedown and exerted instead when banished", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [banishChosenCharacter],
      play: [mickeyMouseMinnieMouseAdventuringDuo],
      inkwell: banishChosenCharacter.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(banishChosenCharacter, {
        targets: [mickeyMouseMinnieMouseAdventuringDuo],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(mickeyMouseMinnieMouseAdventuringDuo)).toBe(
      "inkwell",
    );
    expect(
      testEngine.getCardPublicFaceState(
        mickeyMouseMinnieMouseAdventuringDuo,
        "inkwell",
        PLAYER_ONE,
      ),
    ).toBe("faceDown");
    expect(testEngine.asPlayerOne().isExerted(mickeyMouseMinnieMouseAdventuringDuo)).toBe(true);
  });

  // Plan 357, CR 6.5.4: what happens instead may trigger abilities.
  it("is put into the inkwell for triggers and for the log, by an effect and in a challenge", () => {
    const watcher = createMockCharacter({
      id: "mickey-minnie-adventuring-duo-ink-watcher",
      name: "Ink Watcher",
      cost: 1,
      abilities: [
        {
          id: "watch-ink",
          type: "triggered",
          trigger: { event: "ink", timing: "whenever", on: "CONTROLLER" },
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        },
      ] as never,
    });
    const killer = createMockCharacter({
      id: "mickey-minnie-adventuring-duo-ink-killer",
      name: "Killer",
      cost: 1,
      strength: 9,
      willpower: 9,
    });
    const duo = mickeyMouseMinnieMouseAdventuringDuo;
    const byEffect = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [banishChosenCharacter],
      play: [watcher, duo],
      inkwell: banishChosenCharacter.cost,
    });
    expect(
      byEffect.asPlayerOne().playCard(banishChosenCharacter, { targets: [duo] }),
    ).toBeSuccessfulCommand();
    const inChallenge = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [watcher, { card: duo, isDrying: false }], deck: 3 },
      { play: [{ card: killer, exerted: true }], deck: 3 },
    );
    expect(inChallenge.asPlayerOne().challenge(duo, killer)).toBeSuccessfulCommand();
    for (const testEngine of [byEffect, inChallenge]) {
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
      const log = JSON.stringify(
        testEngine
          .getServerEngine()
          .getRuntime()
          .getMoveLogHistory()
          .flatMap((entry) => entry.public),
      );
      expect(log).toContain("lorcana.outcome.cardInked");
      expect(log).not.toContain("no-valid-targets");
      expect(log).not.toContain("anished");
    }
  });

  // Plan 357, CR 6.5.4: the banish never happens, so nothing that follows a banish does.
  it("isn't banished by an effect or in a challenge for triggers and for the turn's record", () => {
    const watcher = createMockCharacter({
      id: "mickey-minnie-adventuring-duo-watcher",
      name: "Watcher",
      cost: 1,
      abilities: [
        {
          id: "watch",
          type: "triggered",
          trigger: { event: "banish", timing: "whenever", on: "YOUR_OTHER_CHARACTERS" },
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        },
      ] as never,
    });
    const killer = createMockCharacter({
      id: "mickey-minnie-adventuring-duo-killer",
      name: "Killer",
      cost: 1,
      strength: 9,
      willpower: 9,
    });
    for (const [card, lore] of [
      [mickeyBase, 1],
      [mickeyMouseMinnieMouseAdventuringDuo, 0],
    ] as const) {
      const byEffect = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [banishChosenCharacter],
        play: [watcher, card],
        inkwell: banishChosenCharacter.cost,
      });
      expect(
        byEffect.asPlayerOne().playCard(banishChosenCharacter, { targets: [card] }),
      ).toBeSuccessfulCommand();
      const inChallenge = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [watcher, { card, isDrying: false }],
          deck: 3,
        },
        {
          play: [{ card: killer, exerted: true }],
          deck: 3,
        },
      );
      expect(inChallenge.asPlayerOne().challenge(card, killer)).toBeSuccessfulCommand();
      for (const testEngine of [byEffect, inChallenge]) {
        expect(testEngine.asPlayerOne().getCardZone(card)).toBe(lore ? "discard" : "inkwell");
        expect(testEngine.getLore(PLAYER_ONE)).toBe(lore);
        expect(
          testEngine.asServer().getState().G.turnMetadata.banishedCharactersThisTurn ?? [],
        ).toHaveLength(lore);
      }
    }
  });

  // CR 7.5.2: each card is a separate instance.
  it("counts every card of the stack that goes into the inkwell, banished or put there", () => {
    const watcher = createMockCharacter({
      id: "mickey-minnie-adventuring-duo-stack-watcher",
      name: "Ink Watcher",
      cost: 1,
      abilities: [
        {
          id: "watch-stack",
          type: "triggered",
          trigger: { event: "ink", timing: "whenever", on: "CONTROLLER" },
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        },
      ] as never,
    });
    const inkChosenCharacter = createMockAction({
      id: "mickey-minnie-adventuring-duo-ink-action",
      name: "Ink Chosen Character",
      cost: 1,
      abilities: [
        {
          type: "action",
          effect: {
            type: "put-into-inkwell",
            source: "chosen-character",
            target: {
              selector: "chosen",
              count: 1,
              owner: "any",
              zones: ["play"],
              cardTypes: ["character"],
            },
            facedown: true,
            exerted: true,
          },
        },
      ] as never,
    });
    for (const action of [banishChosenCharacter, inkChosenCharacter]) {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mickeyMouseMinnieMouseAdventuringDuo, action],
        play: [watcher, mickeyBase, minnieBase],
        inkwell: action.cost,
      });
      const player = testEngine.asPlayerOne();
      expect(
        player.playCard(mickeyMouseMinnieMouseAdventuringDuo, {
          cost: {
            cost: "shift",
            shiftTarget: testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE),
            additionalShiftTargets: [testEngine.findCardInstanceId(minnieBase, "play", PLAYER_ONE)],
          },
        }),
      ).toBeSuccessfulCommand();
      expect(
        player.playCard(action, { targets: [mickeyMouseMinnieMouseAdventuringDuo] }),
      ).toBeSuccessfulCommand();
      while (player.getBagCount() > 0) {
        expect(player.resolveNextPending()).toBeSuccessfulCommand();
      }
      expect(testEngine.getLore(PLAYER_ONE)).toBe(3);
      expect(
        testEngine.asServer().getState().G.turnMetadata.cardsPutIntoInkwellThisTurn,
      ).toHaveLength(3);
    }
  });

  // CR 8.4.2, 7.5.4
  it("does not name a card that was facedown under the banished Duo, not even to its owner", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [banishChosenCharacter],
      play: [
        {
          card: mickeyMouseMinnieMouseAdventuringDuo,
          cardsUnder: [{ card: mickeyBase, publicFaceState: "faceDown" }],
        },
      ],
      inkwell: banishChosenCharacter.cost,
    });
    expect(
      testEngine
        .asPlayerOne()
        .playCard(banishChosenCharacter, { targets: [mickeyMouseMinnieMouseAdventuringDuo] }),
    ).toBeSuccessfulCommand();
    const underId = testEngine.findCardInstanceId(mickeyBase, "inkwell", PLAYER_ONE);
    const view = testEngine
      .getServerEngine()
      .getRuntime()
      .getFilteredView({ role: "player", playerID: PLAYER_ONE });
    for (const seen of [testEngine.getBoard("playerOne"), view]) {
      expect(JSON.stringify(seen)).not.toContain(`"${underId}"`);
    }
  });

  it("puts the entire shifted stack into the inkwell when banished", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseMinnieMouseAdventuringDuo, banishChosenCharacter],
      play: [mickeyBase, minnieBase],
      inkwell: banishChosenCharacter.cost,
    });
    const mickeyTarget = testEngine.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    const minnieTarget = testEngine.findCardInstanceId(minnieBase, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, {
        cost: {
          cost: "shift",
          shiftTarget: mickeyTarget,
          additionalShiftTargets: [minnieTarget],
        },
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().playCard(banishChosenCharacter, {
        targets: [mickeyMouseMinnieMouseAdventuringDuo],
      }),
    ).toBeSuccessfulCommand();

    for (const card of [mickeyMouseMinnieMouseAdventuringDuo, mickeyBase, minnieBase]) {
      expect(testEngine.asPlayerOne().getCardZone(card)).toBe("inkwell");
      expect(testEngine.getCardPublicFaceState(card, "inkwell", PLAYER_ONE)).toBe("faceDown");
      expect(testEngine.asPlayerOne().isExerted(card)).toBe(true);
    }
  });
});
