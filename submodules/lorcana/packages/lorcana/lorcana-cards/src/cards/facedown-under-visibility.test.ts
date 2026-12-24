// Plan 260. No player can look at a card facedown under another card, not even
// its owner (CR 8.4.2). Every viewer still sees which card it is under and how
// many there are. The characters under a shifted character are faceup and stay
// public.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { shift } from "../helpers/abilities/shift";
import { dragonFire } from "./001/actions/130-dragon-fire";
import { visitingChristmasPast } from "./011/actions/162-visiting-christmas-past";
import { willieTheGiantGhostOfChristmasPresent } from "./011/characters/126-willie-the-giant-ghost-of-christmas-present";
import { jiminyCricketGhostOfChristmasPast } from "./011/characters/146-jiminy-cricket-ghost-of-christmas-past";

const P3 = "player_three";

const filler = createMockCharacter({ id: "facedown-filler", name: "Filler", cost: 1 });
const secret = createMockCharacter({ id: "facedown-secret", name: "Secret", cost: 1 });
const shiftedJiminy = createMockCharacter({
  id: "facedown-shifter",
  name: "Jiminy Cricket",
  cost: 5,
  abilities: [shift(1)],
});

type Viewer = Parameters<
  ReturnType<
    ReturnType<LorcanaMultiplayerTestEngine["getServerEngine"]>["getRuntime"]
  >["getFilteredView"]
>[0];
type Meta = { cardsUnder?: string[]; stackParentId?: string };

for (const seats of [2, 3]) {
  const players = seats === 2 ? [PLAYER_ONE, PLAYER_TWO] : [PLAYER_ONE, PLAYER_TWO, P3];
  const viewers = [
    ...players.map((playerID) => ({ role: "player", playerID })),
    { role: "spectator" },
  ] as Viewer[];

  function boosted() {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: jiminyCricketGhostOfChristmasPast, isDrying: false }],
        hand: [shiftedJiminy, dragonFire],
        inkwell: 10,
        deck: [filler, filler, secret],
      },
      { deck: 5 },
      seats === 3 ? { additionalPlayers: { [P3]: { deck: 5 } } } : {},
    );
    const deck = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    const parentId = g.findCardInstanceId(jiminyCricketGhostOfChristmasPast, "play", PLAYER_ONE);
    expect(
      g.asPlayerOne().activateAbility(jiminyCricketGhostOfChristmasPast, { ability: "Boost" }),
    ).toBeSuccessfulCommand();
    const underId = g.getCardInstanceIdsInZone("limbo", PLAYER_ONE)[0]!;
    expect(deck.at(-1)).toBe(underId);
    const viewFor = (viewer: Viewer) => {
      const view = g.getServerEngine().getRuntime().getFilteredView(viewer);
      const zones = view.ctx.zones.private!;
      return { view, zones, metaOf: (id: string) => zones.cardMeta[id] as Meta | undefined };
    };
    return { g, parentId, underId, viewFor };
  }

  describe(`cards facedown under a card, ${seats} players`, () => {
    it("hides a Boost card from every viewer, its owner included, and keeps its place", () => {
      const { parentId, underId, viewFor } = boosted();
      for (const viewer of viewers) {
        const { view, zones, metaOf } = viewFor(viewer);
        expect(JSON.stringify(view)).not.toContain(`"${underId}"`);

        const [projectedId, ...others] = zones.zoneCards[`limbo:${PLAYER_ONE}`]!;
        expect(others).toEqual([]);
        expect(metaOf(projectedId!)?.stackParentId).toBe(parentId);
        expect(metaOf(parentId)?.cardsUnder).toEqual([projectedId!]);
        expect(zones.cardIndex[projectedId!]).toMatchObject({
          zoneKey: `limbo:${PLAYER_ONE}`,
          ownerID: PLAYER_ONE,
        });
      }
    });

    it("keeps the faceup character under a shifted character public", () => {
      const { g, parentId, underId, viewFor } = boosted();
      expect(
        g.asPlayerOne().playCard(shiftedJiminy, { cost: { cost: "shift", shiftTarget: parentId } }),
      ).toBeSuccessfulCommand();
      const topId = g.findCardInstanceId(shiftedJiminy, "play", PLAYER_ONE);
      for (const viewer of viewers) {
        const { view, zones, metaOf } = viewFor(viewer);
        expect(JSON.stringify(view)).not.toContain(`"${underId}"`);
        expect(zones.zoneCards[`limbo:${PLAYER_ONE}`]).toContain(parentId);
        expect(metaOf(topId)?.cardsUnder).toHaveLength(2);
        expect(metaOf(topId)?.cardsUnder).toContain(parentId);
      }
    });

    it("shows the card again once it is banished with its character", () => {
      const { g, parentId, underId, viewFor } = boosted();
      expect(g.asPlayerOne().playCard(dragonFire, { targets: [parentId] })).toBeSuccessfulCommand();
      for (const viewer of viewers) {
        expect(viewFor(viewer).zones.zoneCards[`discard:${PLAYER_ONE}`]).toContain(underId);
      }
    });
  });
}

// A client may hold only its own filtered view, and must be able to act from it.
describe("playing from a player's own filtered view", () => {
  const loadOwnView = (g: LorcanaMultiplayerTestEngine) => {
    const view = g
      .getServerEngine()
      .getRuntime()
      .getFilteredView({ role: "player", playerID: PLAYER_ONE });
    g.asPlayerOne().loadState(view as Parameters<ReturnType<typeof g.asPlayerOne>["loadState"]>[0]);
  };

  it("a facedown card under a card can be chosen for Visiting Christmas Past", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: jiminyCricketGhostOfChristmasPast, isDrying: false }],
      hand: [visitingChristmasPast],
      inkwell: 10,
      deck: [filler, secret],
    });
    expect(
      g.asPlayerOne().activateAbility(jiminyCricketGhostOfChristmasPast, { ability: "Boost" }),
    ).toBeSuccessfulCommand();
    const underId = g.getCardInstanceIdsInZone("limbo", PLAYER_ONE)[0]!;
    expect(g.asPlayerOne().playCard(visitingChristmasPast)).toBeSuccessfulCommand();

    loadOwnView(g);
    expect(g.asPlayerOne().resolveNextPending({ targets: [underId] })).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toContain(underId);
  });

  it("Willie the Giant can quest after a card was put under him", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: willieTheGiantGhostOfChristmasPresent, isDrying: false }],
      inkwell: 10,
      deck: [filler, secret],
    });
    expect(
      g.asPlayerOne().activateAbility(willieTheGiantGhostOfChristmasPresent, { ability: "Boost" }),
    ).toBeSuccessfulCommand();

    loadOwnView(g);
    expect(g.asPlayerOne().quest(willieTheGiantGhostOfChristmasPresent)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_ONE)).toBe(willieTheGiantGhostOfChristmasPresent.lore);
  });
});
