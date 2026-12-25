import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "./index";

type Stat = "strength" | "lore";

/** "While this character has [value] {S} or more (or less), [target] get +[modifier]." */
const conditional = (
  id: string,
  strength: number,
  options: {
    value: number;
    comparison?: "greater-or-equal" | "less-or-equal";
    stat?: Stat;
    modifier?: number;
    target?: unknown;
  },
) =>
  createMockCharacter({
    id,
    name: id,
    cost: 1,
    strength,
    willpower: 9,
    lore: 1,
    abilities: [
      {
        type: "static",
        condition: {
          type: "stat-threshold",
          stat: "strength",
          value: options.value,
          comparison: options.comparison ?? "greater-or-equal",
          target: "SELF",
        },
        effect: {
          type: "modify-stat",
          stat: options.stat ?? "lore",
          modifier: options.modifier ?? 2,
          target: options.target ?? "SELF",
        },
      },
    ] as never,
  });
const change = (id: string, modifier: number) =>
  createMockAction({
    id,
    name: id,
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: {
          type: "modify-stat",
          stat: "strength",
          modifier,
          duration: "this-turn",
          target: { selector: "chosen", count: 1, zones: ["play"], cardTypes: ["character"] },
        },
      },
    ] as never,
  });
const others = {
  selector: "all",
  count: "all",
  owner: "you",
  zones: ["play"],
  cardTypes: ["character"],
  excludeSelf: true,
};

// Plan 302: a bonus with a strength condition follows the current strength.
describe("a static bonus while a character has some strength", () => {
  it("goes when the strength drops below the printed threshold, and comes back", () => {
    const hero = conditional("threshold-hero", 5, { value: 5 });
    const [weaken, strengthen] = [change("weaken", -2), change("strengthen", 2)];
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hero],
      hand: [weaken, strengthen],
      deck: 6,
    });
    const player = engine.asPlayerOne();
    expect(player.getCard(hero).lore).toBe(3);
    expect(player.playCard(weaken, { targets: [hero] })).toBeSuccessfulCommand();
    expect(player.getCard(hero).lore).toBe(1);
    expect(player.playCard(strengthen, { targets: [hero] })).toBeSuccessfulCommand();
    expect(player.getCard(hero).lore).toBe(3);
  });

  it("goes when another static ability lowers the strength", () => {
    const hero = conditional("threshold-hero", 5, { value: 5 });
    const damper = createMockCharacter({
      id: "damper",
      name: "Damper",
      cost: 1,
      abilities: [
        {
          type: "static",
          effect: { type: "modify-stat", stat: "strength", modifier: -1, target: others },
        },
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hero, damper] });
    expect(engine.asPlayerOne().getCard(hero).lore).toBe(1);
    expect(engine.asPlayerOne().quest(hero)).toBeSuccessfulCommand();
    expect(engine.getLore(PLAYER_ONE)).toBe(1);
  });

  it("one bonus can switch on the next, whichever is in play first", () => {
    const first = conditional("first", 3, { value: 3, stat: "strength", target: others });
    const second = conditional("second", 2, { value: 4 });
    for (const play of [
      [first, second],
      [second, first],
    ]) {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play });
      expect(engine.asPlayerOne().getCard(second).strength).toBe(4);
      expect(engine.asPlayerOne().getCard(second).lore).toBe(3);
    }
  });

  // Plan 344: a bonus that was off for a moment while the others settled comes back, and so
  // does the bonus of a character that needs it.
  it("has the same result for every order in which the cards are looked at", () => {
    const strengthOfOthers = (modifier: number) =>
      ({ stat: "strength", modifier, target: others }) as const;
    const create = {
      follower: (id: string) => conditional(id, 1, { value: 1 }),
      hero: (id: string) => conditional(id, 6, { value: 5, ...strengthOfOthers(1) }),
      middle: (id: string) => conditional(id, 3, { value: 4, ...strengthOfOthers(-1) }),
      last: (id: string) => conditional(id, 3, { value: 1, ...strengthOfOthers(-1) }),
    };
    const orders = <T>(items: T[]): T[][] =>
      items.length === 0
        ? [[]]
        : items.flatMap((item) =>
            orders(items.filter((other) => other !== item)).map((rest) => [item, ...rest]),
          );
    for (const order of orders(Object.keys(create) as (keyof typeof create)[])) {
      const play = order.map((role) => create[role](role));
      const player = LorcanaMultiplayerTestEngine.createWithFixture({ play }).asPlayerOne();
      const result = Object.fromEntries(
        order.map((role, index) => [role, player.getCard(play[index]!)]),
      );
      expect(result).toMatchObject({
        follower: { strength: 1, lore: 3 },
        hero: { strength: 5 },
        middle: { strength: 3 },
        last: { strength: 4 },
      });
    }
  });

  it("settles when two characters switch each other on and off", () => {
    const giver = conditional("giver", 3, { value: 3, stat: "strength", target: others });
    const taker = conditional("taker", 3, {
      value: 5,
      stat: "strength",
      modifier: -2,
      target: others,
    });
    for (const play of [
      [giver, taker],
      [taker, giver],
    ]) {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play });
      expect(engine.asPlayerOne().getCard(giver).strength).toBeGreaterThan(0);
      expect(engine.asPlayerOne().quest(giver)).toBeSuccessfulCommand();
    }
  });
});
