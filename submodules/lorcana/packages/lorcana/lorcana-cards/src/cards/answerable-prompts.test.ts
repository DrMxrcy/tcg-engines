// Plans 377, 378, 382, 383 and 385: whoever is asked something finds an answer the rules accept.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { princeJohnsMirror } from "./005/items/098-prince-johns-mirror";
import { transportPod } from "./006/items/100-transport-pod";
import { mysticalTreeMamaOdiesHome } from "./006/locations/069-mystical-tree-mama-odies-home";
import { tukTukLivelyPartner } from "./009/characters/129-tuk-tuk-lively-partner";
import { goliathClanLeader } from "./010/characters/173-goliath-clan-leader";
import { johnSmithUndauntedProtector } from "./011/characters/193-john-smith-undaunted-protector";
import { almaMadrigalHeartOfTheFamily } from "./012/characters/045-alma-madrigal-heart-of-the-family";

const mock = (id: string) => createMockCharacter({ id, name: id, cost: 6, willpower: 5 });
const many = (id: string, count: number) =>
  Array.from({ length: count }, (_, index) => mock(`${id}-${index}`));
type Side = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

const start = (one: Side, two: Side) => {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...one },
    { deck: 10, ...two },
  );
  const server = game.asServer();
  const isAsked = () => {
    const { G } = server.getState();
    return G.pendingEffects.length > 0 || G.triggeredAbilities.bag.items.length > 0;
  };
  /** The bot answers, with a yes where it can, until nothing is asked. */
  const answerAll = () => {
    expect(isAsked()).toBe(true);
    for (let step = 0; isAsked(); step += 1) {
      expect(step).toBeLessThan(10);
      const offers = server.enumerateAutomatedActionsForCurrentActor().candidates;
      const offer =
        offers.find((it) => !("resolveOptional" in it) || it.resolveOptional !== false) ??
        offers[0];
      expect(offer).toBeDefined();
      expect(server.executeAutomatedActionCandidateForCurrentActor(offer!).success).toBe(true);
    }
  };
  const endTurn = (player: string) =>
    expect(server.dispatch("passTurn", player as never, {} as never).success).toBe(true);
  return { game, answerAll, endTurn };
};

describe("the bot answers", () => {
  it("a move of damage among more characters than it looks at", () => {
    const [damaged, ...healthy] = many("mine", 12);
    const { game, answerAll } = start(
      {
        play: [
          { card: almaMadrigalHeartOfTheFamily, isDrying: false },
          ...healthy,
          { card: damaged!, damage: 2 },
        ],
      },
      { play: many("theirs", 12) },
    );
    expect(game.asPlayerOne().quest(almaMadrigalHeartOfTheFamily)).toBeSuccessfulCommand();
    answerAll();
    expect(game.asPlayerOne().getCard(damaged!)?.damage).toBe(1);
  });

  it("the move of damage of Mystical Tree among many characters", () => {
    const [here, ...others] = many("mine", 12);
    const { game, answerAll, endTurn } = start(
      {
        play: [
          mysticalTreeMamaOdiesHome,
          ...others,
          { card: here!, atLocation: mysticalTreeMamaOdiesHome, damage: 2 },
        ],
      },
      { play: many("theirs", 12) },
    );
    endTurn(PLAYER_ONE);
    endTurn(PLAYER_TWO);
    answerAll();
    expect(game.asPlayerOne().getCard(here!)?.damage).toBe(1);
  });

  it("lists more than one way to discard many cards, for a player who picks from the list", () => {
    const { game, endTurn } = start({ play: [goliathClanLeader], hand: many("hand", 13) }, {});
    endTurn(PLAYER_ONE);
    const server = game.asServer();
    let offers = server.enumerateAutomatedActionsForCurrentActor().candidates;
    if (offers[0]?.family === "resolveBag") {
      server.executeAutomatedActionCandidateForCurrentActor(offers[0]);
      offers = server.enumerateAutomatedActionsForCurrentActor().candidates;
    }
    const discards = offers.map((offer) => ("targets" in offer ? [...(offer.targets ?? [])] : []));
    expect(discards.length).toBeGreaterThan(30);
    expect(discards.every((cards) => new Set(cards).size === 11)).toBe(true);
    expect(new Set(discards.map((cards) => cards.join())).size).toBe(discards.length);
  });

  it("a discard of many cards by keeping the most expensive ones", () => {
    const hand = Array.from({ length: 20 }, (_, index) =>
      createMockCharacter({ id: `cost-${index}`, name: `cost-${index}`, cost: index + 1 }),
    );
    for (const cards of [hand, hand.toReversed()]) {
      const { game, endTurn } = start({ play: [goliathClanLeader], hand: cards }, {});
      endTurn(PLAYER_ONE);
      const server = game.asServer();
      let offers = server.enumerateAutomatedActionsForCurrentActor().candidates;
      if (offers[0]?.family === "resolveBag") {
        server.executeAutomatedActionCandidateForCurrentActor(offers[0]);
        offers = server.enumerateAutomatedActionsForCurrentActor().candidates;
      }
      const inHand = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
      const kept = offers.map((offer) => {
        const discarded = ("targets" in offer ? (offer.targets ?? []) : []) as readonly string[];
        return inHand
          .filter((id) => !discarded.includes(id))
          .map((id) => server.getCardDefinitionByInstanceId(id as never)?.cost ?? 0)
          .toSorted((left, right) => left - right);
      });
      expect(kept).toContainEqual([19, 20]);
      expect(Math.min(...kept.flat())).toBeGreaterThan(7);
    }
  });

  it("a choice of many characters around the one that must be chosen", () => {
    const banishNine = createMockAction({
      id: "banish-nine",
      name: "banish-nine",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "banish",
            target: {
              selector: "chosen",
              count: 9,
              owner: "opponent",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        },
      ] as never,
    });
    const { game } = start(
      { hand: [banishNine] },
      { play: [...many("theirs", 14), johnSmithUndauntedProtector] },
    );
    const john = game.findCardInstanceId(johnSmithUndauntedProtector, "play", PLAYER_TWO);
    const { candidates, diagnostics } = game.asServer().enumerateAutomatedActionsForCurrentActor();
    const lists = candidates.flatMap((offer) =>
      offer.family === "playCard" && offer.targets ? [offer.targets as readonly string[]] : [],
    );
    // No try is spent on a list without that character.
    expect(diagnostics.filter(({ kind }) => kind === "validation-reject")).toHaveLength(0);
    expect(lists.length).toBeGreaterThan(30);
    expect(lists.every((targets) => targets.includes(john))).toBe(true);
  });

  it("a discard of more cards than it looks at", () => {
    const own = start({ play: [goliathClanLeader], hand: many("hand", 13) }, {});
    own.endTurn(PLAYER_ONE);
    own.answerAll();
    expect(own.game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);

    const theirs = start({ play: [princeJohnsMirror] }, { hand: many("hand", 13) });
    theirs.endTurn(PLAYER_ONE);
    theirs.endTurn(PLAYER_TWO);
    theirs.answerAll();
    expect(theirs.game.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(3);
  });

  it("a discard of almost a whole big hand without trying every part of it", () => {
    const { game, answerAll, endTurn } = start(
      { play: [goliathClanLeader], hand: many("hand", 45) },
      {},
    );
    endTurn(PLAYER_ONE);
    answerAll();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);
  });

  it("a move to a location when everybody is there already", () => {
    const { answerAll, endTurn } = start(
      {
        play: [
          transportPod,
          mysticalTreeMamaOdiesHome,
          { card: mock("here"), atLocation: mysticalTreeMamaOdiesHome },
        ],
      },
      {},
    );
    endTurn(PLAYER_ONE);
    endTurn(PLAYER_TWO);
    answerAll();
  });

  it("the move of Tuk Tuk when the other character is there already", () => {
    const { game, answerAll } = start(
      {
        hand: [tukTukLivelyPartner],
        inkwell: tukTukLivelyPartner.cost,
        play: [
          mysticalTreeMamaOdiesHome,
          { card: mock("here"), atLocation: mysticalTreeMamaOdiesHome },
        ],
      },
      {},
    );
    expect(game.asPlayerOne().playCard(tukTukLivelyPartner)).toBeSuccessfulCommand();
    answerAll();
  });
});
