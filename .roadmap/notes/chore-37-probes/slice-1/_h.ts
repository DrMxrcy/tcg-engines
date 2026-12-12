import { createMockCharacter, createMockItem, createMockSong, createMockLocation } from "@tcg/lorcana-engine/testing";

/** plain character, no abilities */
export const filler = (id: string, extra: Record<string, unknown> = {}) =>
  createMockCharacter({ id: "p37-" + id, name: "P37 " + id, cost: 1, strength: 1, willpower: 3, lore: 1, ...extra } as never);

/** your other characters get +n strength */
export const strBuff = (id: string, n: number) =>
  createMockCharacter({
    id: "p37-" + id,
    name: "P37 " + id,
    cost: 1,
    strength: 1,
    willpower: 3,
    lore: 1,
    abilities: [
      {
        id: "p37-" + id + "-1",
        type: "static",
        text: "buff",
        effect: {
          type: "modify-stat",
          stat: "strength",
          modifier: n,
          target: { selector: "all", count: "all", zones: ["play"], owner: "you", excludeSelf: true },
        },
      },
    ],
  } as never);

export const item = (id: string) => createMockItem({ id: "p37-" + id, name: "P37 " + id, cost: 1 } as never);
export const song = (id: string, cost = 1) =>
  createMockSong({ id: "p37-" + id, name: "P37 " + id, cost, text: "A test song." } as never);
export const loc = (id: string) => createMockLocation({ id: "p37-" + id, name: "P37 " + id, cost: 1, moveCost: 1, willpower: 5, lore: 1 } as never);
export { createMockCharacter };
