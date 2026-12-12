// Match templates: per-deck resources built once and shared by many seeded
// games. A game from a template must be the same game a server built from
// scratch plays, and games from one template must not affect each other.
import { describe, expect, it } from "bun:test";
import {
  createRecordCardCatalog,
  createRecordCardInstanceRegistry,
  type CardCatalog,
  type PlayerId,
} from "#core";
import { LorcanaServer } from "../lorcana-server";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../testing";
import { computeAutomatedActionStateFingerprint } from "./decision-trace";
import { createLorcanaMatchTemplate } from "./headless-match";

const ROSTER = Array.from({ length: 10 }, (_, index) =>
  createMockCharacter({
    id: `template-card-${index}`,
    name: `Template Hero ${index}`,
    cost: 1 + (index % 5),
    strength: 1 + (index % 4),
    willpower: 2 + (index % 5),
    lore: 1 + (index % 3),
    inkable: index % 4 !== 3,
  }),
);
const DEFINITIONS = Object.fromEntries(ROSTER.map((card) => [card.id, card]));
const CATALOG = createRecordCardCatalog("template-cards", DEFINITIONS);
const DECKS = [PLAYER_ONE, PLAYER_TWO].map((playerId, offset) => ({
  playerId: playerId as PlayerId,
  cards: Array.from(
    { length: 40 },
    (_, index) => ROSTER[(index * 3 + offset * 5) % ROSTER.length]!.id,
  ),
}));

/** A server built from scratch for the same decks (normal, not headless). */
function createScratchServer(seed: string, catalog: CardCatalog = CATALOG): LorcanaServer {
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = {};
  for (const deck of DECKS) {
    owners[deck.playerId] = deck.cards.map((cardId, index) => {
      const instanceId = `${deck.playerId}-${index}`;
      cardInstances[instanceId] = cardId;
      return instanceId;
    });
  }
  return new LorcanaServer({
    seed,
    matchID: `scratch-${seed}`,
    goingFirst: PLAYER_ONE as PlayerId,
    cardCatalog: catalog,
    players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
    cardsMaps: { cardInstances, owners },
  });
}

/** State fingerprint without the match/game ids and the ruleset hash (creation time). */
function fingerprint(server: LorcanaServer): string {
  const state = server.getState();
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, matchID: "", gameID: "", rulesetHash: "" },
  } as typeof state);
}

function setUp(server: LorcanaServer): LorcanaServer {
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
  return server;
}

describe("createLorcanaMatchTemplate", () => {
  it("builds deterministic instance ids and headless servers by default", () => {
    const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
    expect(template.headless).toBe(true);
    expect(template.players.map((player) => player.id)).toEqual([PLAYER_ONE, PLAYER_TWO]);
    expect(template.cardsMaps.owners[PLAYER_ONE]?.[0]).toBe(`${PLAYER_ONE}-0`);
    expect(template.cardsMaps.cardInstances[`${PLAYER_TWO}-39`]).toBe(DECKS[1]!.cards[39]);
    expect(Object.isFrozen(template.cardsMaps)).toBe(true);
    expect(template.createServer({ seed: "flag" }).isHeadless()).toBe(true);
    const normal = createLorcanaMatchTemplate({
      cardCatalog: CATALOG,
      decks: DECKS,
      headless: false,
    });
    expect(normal.createServer({ seed: "flag" }).isHeadless()).toBe(false);
  });

  it("rejects ambiguous input", () => {
    expect(() => createLorcanaMatchTemplate({ cardCatalog: CATALOG })).toThrow();
    expect(() =>
      createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: [DECKS[0]!, DECKS[0]!] }),
    ).toThrow();
  });

  it("gives every game a distinct match id unless one is passed", () => {
    const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
    const ids = Array.from(
      { length: 3 },
      () => template.createServer({ seed: "same" }).getState().ctx.matchID,
    );
    expect(new Set(ids).size).toBe(3);
    expect(template.createServer({ seed: "x", matchID: "mine" }).getState().ctx.matchID).toBe(
      "mine",
    );
  });

  it("builds static resources once per template, not per game", () => {
    let validations = 0;
    const countingCatalog: CardCatalog = {
      ref: "counting-template-cards",
      get: (id) => DEFINITIONS[id],
      has: (id) => {
        validations += 1;
        return id in DEFINITIONS;
      },
    };
    const instances = DECKS.reduce((total, deck) => total + deck.cards.length, 0);

    const template = createLorcanaMatchTemplate({ cardCatalog: countingCatalog, decks: DECKS });
    expect(validations).toBe(instances);

    const servers = Array.from({ length: 5 }, (_, seed) =>
      template.createServer({ seed: `once-${seed}` }),
    );
    expect(validations).toBe(instances);
    for (const server of servers) {
      expect(server.staticResources).toBe(template.staticResources);
      const runtime = server.getRuntime() as unknown as { staticResources: unknown };
      expect(runtime.staticResources).toBe(template.staticResources);
    }

    // A server built from scratch validates the same cards again (base + runtime).
    createScratchServer("once-scratch", countingCatalog);
    expect(validations).toBeGreaterThanOrEqual(instances * 3);
  });

  for (let seed = 0; seed < 6; seed++) {
    it(
      `plays the same game as a server built from scratch (seed ${seed})`,
      () => {
        const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
        const fromTemplate = setUp(template.createServer({ seed: `template-equal-${seed}` }));
        const scratch = setUp(createScratchServer(`template-equal-${seed}`));
        expect(fingerprint(fromTemplate)).toBe(fingerprint(scratch));

        const scratchResult = scratch.fastRollout({ seed });
        const templateResult = fromTemplate.fastRollout({ seed });
        expect(scratchResult.stopReason).toBe("game-ended");
        expect(templateResult).toEqual(scratchResult);
        expect(fingerprint(fromTemplate)).toBe(fingerprint(scratch));
        expect(fromTemplate.getStateID()).toBe(scratch.getStateID());
      },
      { timeout: 30_000 },
    );
  }

  it(
    "plays N games from one template like N servers from scratch",
    () => {
      const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
      const seeds = [11, 12];
      const fromTemplate = seeds.map((seed) => setUp(template.createServer({ seed: `n-${seed}` })));
      const scratch = seeds.map((seed) => setUp(createScratchServer(`n-${seed}`)));
      seeds.forEach((seed, index) => {
        expect(fromTemplate[index]!.fastRollout({ seed })).toEqual(
          scratch[index]!.fastRollout({ seed }),
        );
        expect(fingerprint(fromTemplate[index]!)).toBe(fingerprint(scratch[index]!));
      });
    },
    { timeout: 30_000 },
  );

  it(
    "keeps interleaved games from one template independent",
    () => {
      const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
      const play = (server: LorcanaServer, half: boolean, rest: boolean) => {
        if (half) {
          server.fastRollout({ seed: "first-half", maxSteps: 60 });
        }
        if (rest) {
          server.fastRollout({ seed: "second-half" });
        }
      };

      const alone = setUp(template.createServer({ seed: "game-a" }));
      play(alone, true, true);
      const otherAlone = setUp(template.createServer({ seed: "game-b" }));
      play(otherAlone, true, true);

      const gameA = setUp(template.createServer({ seed: "game-a" }));
      const gameB = setUp(template.createServer({ seed: "game-b" }));
      play(gameA, true, false);
      play(gameB, true, true);
      play(gameA, false, true);

      expect(alone.hasGameEnded()).toBe(true);
      expect(fingerprint(gameA)).toBe(fingerprint(alone));
      expect(fingerprint(gameB)).toBe(fingerprint(otherAlone));
      expect(fingerprint(gameA)).not.toBe(fingerprint(gameB));
    },
    { timeout: 30_000 },
  );

  it("shares prebuilt static resources with the runtime only when asked to", () => {
    const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
    const prebuilt = {
      ...template.staticResources,
      instances: createRecordCardInstanceRegistry(
        "custom-instances",
        Object.fromEntries(
          [...template.staticResources.instances.entries!()].map((record) => [
            record.instanceId,
            record,
          ]),
        ),
      ),
    };
    const create = (reuseStaticResources?: boolean) =>
      new LorcanaServer({
        seed: "refs",
        goingFirst: PLAYER_ONE as PlayerId,
        cardCatalog: CATALOG,
        players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
        cardsMaps: template.cardsMaps,
        staticResources: prebuilt,
        ...(reuseStaticResources === undefined ? {} : { reuseStaticResources }),
      });

    // Default (and false): the server uses the given resources, the runtime rebuilds its own.
    for (const server of [create(), create(false)]) {
      expect(server.staticResources).toBe(prebuilt);
      expect(server.getRuntime().getStaticResourceRefs().cardInstancesRef).toMatch(/^cards-maps:/);
    }
    const shared = create(true);
    expect(shared.getRuntime().getStaticResourceRefs().cardInstancesRef).toBe("custom-instances");

    // The fixture harness passes static resources without opting in: the runtime rebuilds.
    const harness = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [ROSTER[0]!], deck: 2 });
    const server = harness.getServerEngine();
    expect(server.getRuntime().getStaticResourceRefs().cardInstancesRef).toMatch(/^cards-maps:/);
    expect(server.getRuntime().getStaticResourceRefs().cardInstancesRef).not.toBe(
      server.staticResources.instances.ref,
    );
  });
});
