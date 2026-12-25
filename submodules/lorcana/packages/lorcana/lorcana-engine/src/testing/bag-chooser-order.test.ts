import { describe, expect, it } from "bun:test";
import { createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "./index";

const onQuest = (id: string, effect: object, on: object | string = "SELF") => ({
  id,
  type: "triggered",
  trigger: { event: "quest", timing: "whenever", on },
  effect,
});
const discard = (target: string) => ({ type: "discard", amount: 1, target, chosen: true });
const lore = { type: "gain-lore", amount: 1, target: "CONTROLLER" };

const quester = createMockCharacter({
  id: "bag-order-quester",
  name: "Quester",
  cost: 1,
  lore: 1,
  abilities: [onQuest("bo-1", discard("OPPONENT")), onQuest("bo-2", lore)] as never,
});
const filler = createMockCharacter({ id: "bag-order-filler", name: "Filler", cost: 1 });

// Plan 290, CR 7.7.4: the resolving player picks the order of their triggers.
describe("a player who has to choose waits for the trigger's controller", () => {
  it("can't resolve the trigger before its controller picked the order", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: quester, isDrying: false }], deck: 3 },
      { hand: [filler, filler], deck: 3 },
    );
    const [one, two] = [engine.asPlayerOne(), engine.asPlayerTwo()];
    expect(one.quest(quester)).toBeSuccessfulCommand();
    const items = one.getBagEffects();
    expect(items).toHaveLength(2);
    // Plan 345: the board tells both players whose trigger is next.
    expect([one, two].map((player) => player.getBoard().bagResolverId)).toEqual([
      PLAYER_ONE,
      PLAYER_ONE,
    ]);
    const card = engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)[0]!;
    for (const item of items) {
      expect(two.resolveBag(item.id, { targets: [card] }).success).toBe(false);
    }
    expect(one.getBagEffects()).toHaveLength(2);

    // Picking the discard first hands the choice to the opponent.
    const discardItem = items.find((item) => item.id === items[0]!.id)!;
    expect(one.resolveBag(discardItem.id)).toBeSuccessfulCommand();
    expect(two.resolveNextPending({ targets: [card] })).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("discard", PLAYER_TWO)).toEqual([card]);
    expect(one.resolveNextBag()).toBeSuccessfulCommand();
    expect(one.getLore(PLAYER_ONE)).toBe(2);
    expect(one.getBagEffects()).toHaveLength(0);
  });

  it("waits while another player is resolving, then may answer the last trigger", () => {
    const watcher = createMockCharacter({
      id: "bag-order-watcher",
      name: "Watcher",
      cost: 1,
      abilities: [
        onQuest("bow-1", discard("OPPONENT"), {
          controller: "opponent",
          cardType: "character",
        }),
      ] as never,
    });
    const active = createMockCharacter({
      id: "bag-order-active",
      name: "Active",
      cost: 1,
      lore: 1,
      abilities: [
        onQuest("boa-1", { type: "optional", chooser: "CONTROLLER", effect: lore }),
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: active, isDrying: false }], hand: [filler, filler], deck: 3 },
      { play: [watcher], deck: 3 },
    );
    const one = engine.asPlayerOne();
    expect(one.quest(active)).toBeSuccessfulCommand();
    const bag = engine.getAuthoritativeState().G.triggeredAbilities.bag;
    expect(bag.items).toHaveLength(2);
    const theirs = bag.items.find((item) => item.controllerId === PLAYER_TWO)!;
    const card = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE)[0]!;
    // Player one has to choose for player two's trigger, but resolves their own first.
    expect(one.resolveBag(theirs.id, { targets: [card] }).success).toBe(false);
    expect(
      engine.getAuthoritativeState().G.triggeredAbilities.bag.lastResolvedPlayerId,
    ).toBeUndefined();
    expect(one.getBoard().bagResolverId).toBe(PLAYER_ONE);
    expect(one.resolveNextBag({ resolveOptional: true })).toBeSuccessfulCommand();
    expect(one.getBoard().bagResolverId).toBe(PLAYER_TWO);
    // Now it is player two's turn to resolve and this is their last one.
    expect(one.resolveBag(theirs.id, { targets: [card] })).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toEqual([card]);
  });

  it("keeps the turn order of three players", () => {
    const when = (event: string, on: object | string, effect: object) =>
      [
        { id: "bos", type: "triggered", trigger: { event, timing: "whenever", on }, effect },
      ] as never;
    const second = createMockCharacter({
      id: "bag-order-seat-2",
      name: "Seat 2",
      cost: 1,
      abilities: when("challenge", { controller: "opponent", cardType: "character" }, lore),
    });
    const third = createMockCharacter({
      id: "bag-order-seat-3",
      name: "Seat 3",
      cost: 1,
      willpower: 9,
      abilities: when("challenged", "SELF", discard("CHALLENGING_PLAYER")),
    });
    const plain = createMockCharacter({
      id: "bag-order-plain",
      name: "Plain",
      cost: 1,
      strength: 1,
      willpower: 9,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: plain, isDrying: false }], hand: [filler, filler], deck: 3 },
      { play: [second], deck: 3 },
      { additionalPlayers: { player_three: { play: [{ card: third, exerted: true }], deck: 3 } } },
    );
    const one = engine.asPlayerOne();
    expect(one.challenge(plain, third)).toBeSuccessfulCommand();
    const { items } = engine.getAuthoritativeState().G.triggeredAbilities.bag;
    expect(items).toHaveLength(2);
    const theirs = items.find((item) => item.controllerId === "player_three")!;
    const card = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE)[0]!;
    // Player two comes before player three (CR 7.7.4), whoever has to choose.
    expect(one.resolveBag(theirs.id, { targets: [card] }).success).toBe(false);
    expect(
      engine.getAuthoritativeState().G.triggeredAbilities.bag.lastResolvedPlayerId,
    ).toBeUndefined();
    expect(engine.asPlayerTwo().resolveNextBag()).toBeSuccessfulCommand();
    expect(one.resolveBag(theirs.id, { targets: [card] })).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toEqual([card]);
    expect(engine.getAuthoritativeState().G.triggeredAbilities.bag.items).toHaveLength(0);
  });
});
