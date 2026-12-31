// Plan 386: checking thousands of candidates of one state derives each card once, not once per check.
import { getOrBuildCommittedStateRegistry } from "../rules/static-effect-registry-cache";
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import * as committedState from "../core/runtime/committed-state";
import * as staticRegistry from "../rules/static-effect-registry";
import * as derivedCardCache from "../runtime-moves/state/derived-card-cache";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "../testing";

const {
  getCommittedPartStamp,
  getCommittedStateStamp,
  isCommittedState,
  isCommittedStatePart,
  markCommittedState,
  withStableState,
} = committedState;

const CHARACTERS_PER_SIDE = 10;
const many = (id: string) =>
  Array.from({ length: CHARACTERS_PER_SIDE }, (_, index) =>
    createMockCharacter({ id: `${id}-${index}`, name: `${id}-${index}`, cost: 2, willpower: 5 }),
  );
const weaken = createMockAction({
  id: "weaken-two",
  name: "weaken-two",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "modify-stat",
        duration: "this-turn",
        stat: "strength",
        modifier: -1,
        target: {
          selector: "chosen",
          count: { upTo: 2 },
          owner: "any",
          zones: ["play"],
          cardTypes: ["character"],
        },
      },
    },
  ],
});

const createCrowdedGame = () =>
  LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 5, hand: [weaken], inkwell: 3, play: many("mine") },
    { deck: 5, play: many("theirs").map((card) => ({ card, exerted: true })) },
  );

describe("the bot lists its moves on a crowded board", () => {
  const spies: { mockRestore(): void }[] = [];
  afterEach(() => {
    for (const spy of spies.splice(0)) spy.mockRestore();
  });

  const countWork = (game: ReturnType<typeof createCrowdedGame>) => {
    const registries = spyOn(staticRegistry, "buildStaticEffectRegistry");
    spies.push(registries);
    registries.mockClear();
    const { candidates } = game.asServer().enumerateAutomatedActionsForCurrentActor();
    // Playing the action alone has more than thirty answers.
    expect(candidates.filter(({ family }) => family === "playCard").length).toBeGreaterThan(30);
    return { registries: registries.mock.calls.length, candidates };
  };

  it("builds the static effects a few times for a loaded state, not for every candidate", () => {
    const work = countWork(createCrowdedGame());
    expect(work.candidates.length).toBeGreaterThan(100);
    // A challenge preview builds its own; before, checking this board took over three thousand.
    expect(work.registries).toBeLessThan(work.candidates.length);
  });

  it("gives the same list for a loaded state and for one the game reached", () => {
    const game = createCrowdedGame();
    const server = game.asServer();
    const first = server.enumerateAutomatedActionsForCurrentActor().candidates;
    expect(isCommittedState(server.getState())).toBe(false);
    markCommittedState(server.getState());
    expect(server.enumerateAutomatedActionsForCurrentActor().candidates).toEqual(first);
  });

  it("sees a change made to a loaded state between two lists", () => {
    const game = createCrowdedGame();
    const server = game.asServer();
    const quests = () =>
      server
        .enumerateAutomatedActionsForCurrentActor()
        .candidates.filter(({ family }) => family === "quest").length;
    expect(quests()).toBe(CHARACTERS_PER_SIDE);
    const state = server.getState() as unknown as {
      ctx: { zones: { private: { cardMeta: Record<string, { state?: string }> } } };
    };
    const [cardId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const { cardMeta } = state.ctx.zones.private;
    cardMeta[cardId!] = { ...cardMeta[cardId!], state: "exerted" };
    expect(quests()).toBe(CHARACTERS_PER_SIDE - 1);
  });
});

describe("a state marked for one task", () => {
  const createState = () => ({ G: {}, ctx: { zones: { private: {} } } });

  it("is committed only while the task runs, also when it throws", () => {
    const state = createState();
    expect(withStableState(state, () => isCommittedState(state))).toBe(true);
    expect(isCommittedState(state)).toBe(false);
    expect(() =>
      withStableState(state, () => {
        throw new Error("stop");
      }),
    ).toThrow("stop");
    expect(isCommittedState(state)).toBe(false);
    expect(isCommittedStatePart(state.G)).toBe(false);
    expect(isCommittedStatePart(state.ctx.zones.private)).toBe(false);
  });

  it("gets another mark each time, and keeps the mark of a part that was committed before", () => {
    const state = createState();
    const shared = markCommittedState(createState());
    state.G = shared.G;
    const mark = getCommittedPartStamp(shared.G);
    const first = withStableState(state, () => getCommittedStateStamp(state));
    const second = withStableState(state, () => getCommittedStateStamp(state));
    expect(first).toBeDefined();
    expect(second).not.toBe(first);
    expect(getCommittedPartStamp(shared.G)).toBe(mark);
  });

  it("keeps a card's values for one mark and one player, and none for an unmarked state", () => {
    const state = createState();
    const staticResources = {};
    let builds = 0;
    const read = (actorPlayerId: string) =>
      derivedCardCache.getOrBuildCommittedCardProjection({
        state,
        staticResources,
        actorPlayerId,
        cardInstanceId: "card",
        build: () => ({ strength: (builds += 1) }),
      }).strength;
    expect([read("one"), read("one")]).toEqual([1, 2]);
    withStableState(state, () => {
      expect([read("one"), read("one"), read("two"), read("two")]).toEqual([3, 3, 4, 4]);
    });
    withStableState(state, () => expect(read("one")).toBe(5));
  });

  it("builds the static effects again when a loaded state shares its G with a committed one", () => {
    const { G } = markCommittedState(createState());
    const state = {
      G,
      ctx: {
        zones: { private: { zoneCards: {}, cardIndex: {}, cardMeta: {} } },
        status: { turn: 1 },
        priority: {},
      },
    } as unknown as Parameters<typeof getOrBuildCommittedStateRegistry>[0]["state"];
    const read = () =>
      getOrBuildCommittedStateRegistry({
        state,
        definitionsKey: G,
        getDefinitionByInstanceId: () => undefined,
      });
    const first = withStableState(state, () => {
      expect(read()).toBe(read());
      return read();
    });
    // Between the two calls the owner may have moved a card, on the same objects.
    expect(withStableState(state, read)).not.toBe(first);
  });
});
