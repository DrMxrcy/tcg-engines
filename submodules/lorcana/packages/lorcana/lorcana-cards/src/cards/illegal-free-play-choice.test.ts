import { describe, expect, it } from "bun:test";
import {
  createMockCharacter,
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
} from "@tcg/lorcana-engine/testing";
import { justInTime } from "./001/actions/029-just-in-time";
import { dragonFire } from "./001/actions/130-dragon-fire";
import { theReturnOfHercules } from "./007/actions/118-the-return-of-hercules";
import { mysticalInkcaster } from "./011/items/066-mystical-inkcaster";

const small = createMockCharacter({ id: "free-play-small", name: "Small", cost: 3 });
const large = createMockCharacter({ id: "free-play-large", name: "Large", cost: 8 });

// Plan 295: an illegal card is refused with the move, before anything is paid.
describe("the card chosen for a free play", () => {
  it("The Return of Hercules refuses a card that isn't a character, for each player", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [theReturnOfHercules, dragonFire, small], inkwell: 5, deck: 2 },
      { hand: [dragonFire, small], deck: 2 },
    );
    const [one, two] = [engine.asPlayerOne(), engine.asPlayerTwo()];
    expect(one.playCard(theReturnOfHercules)).toBeSuccessfulCommand();
    for (const [player, seat] of [
      [one, "p1"],
      [two, "p2"],
    ] as const) {
      const action = engine.findCardInstanceId(dragonFire, "hand", seat);
      const character = engine.findCardInstanceId(small, "hand", seat);
      expect(player.resolveNextPending({ resolveOptional: true, targets: [action] }).success).toBe(
        false,
      );
      expect(
        player.resolveNextPending({ resolveOptional: true, targets: [character] }),
      ).toBeSuccessfulCommand();
      expect(player.getCardZone(small)).toBe("play");
    }
  });

  it("Just in Time refuses a character that costs too much when it is played", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, small, large],
      inkwell: justInTime.cost,
      deck: 2,
    });
    const one = engine.asPlayerOne();
    const play = (card: typeof small) =>
      one.playCard(justInTime, {
        resolveOptional: true,
        targets: [engine.findCardInstanceId(card, "hand", "p1")],
      });
    expect(play(large).success).toBe(false);
    expect(one.getCardZone(justInTime)).toBe("hand");
    expect(one.getAvailableInk(PLAYER_ONE)).toBe(justInTime.cost);
    expect(play(small)).toBeSuccessfulCommand();
    expect(one.getCardZone(small)).toBe("play");
  });

  it("is refused as well when the player holds no legal card", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [justInTime, large, theReturnOfHercules, dragonFire], inkwell: 10, deck: 2 },
      { hand: [dragonFire], deck: 2 },
    );
    const one = engine.asPlayerOne();
    expect(
      one.playCard(justInTime, {
        resolveOptional: true,
        targets: [engine.findCardInstanceId(large, "hand", "p1")],
      }).success,
    ).toBe(false);
    expect(one.playCard(theReturnOfHercules)).toBeSuccessfulCommand();
    const two = engine.asPlayerTwo();
    // Player one could still play Large; player two has no character at all.
    expect(one.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
    const action = engine.findCardInstanceId(dragonFire, "hand", "p2");
    expect(two.resolveNextPending({ resolveOptional: true, targets: [action] }).success).toBe(
      false,
    );
    expect(two.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
  });

  it("an ability refuses unknown costs and the illegal card they hid", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [small, large],
      play: [mysticalInkcaster],
      inkwell: 3,
      deck: 2,
    });
    const one = engine.asPlayerOne();
    const activate = (card: typeof small, costs?: object) =>
      engine.asServer().dispatch("activateAbility", PLAYER_ONE, {
        cardId: engine.findCardInstanceId(mysticalInkcaster, "play", "p1"),
        abilityIndex: 0,
        targets: [engine.findCardInstanceId(card, "hand", "p1")],
        ...(costs ? { costs } : {}),
      } as never);
    const smallId = engine.findCardInstanceId(small, "hand", "p1");
    expect(activate(large).success).toBe(false);
    for (const costs of [
      { somethingElse: [smallId] },
      { discardCards: smallId },
      { discardCards: [smallId] },
    ]) {
      expect(activate(large, costs).success).toBe(false);
      expect(activate(small, costs).success).toBe(false);
    }
    expect(one.getAvailableInk(PLAYER_ONE)).toBe(3);
    expect(activate(small, {}).success).toBe(true);
    expect(engine.asServer().getCardZone(small)).toBe("play");
  });
});
