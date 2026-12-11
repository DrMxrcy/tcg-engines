import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockAction, createMockCharacter, createMockItem } from "@tcg/lorcana-engine/testing";
import { belleApprenticeInventor } from "../../007/characters/159-belle-apprentice-inventor";
import { scroogeMcduckResourcefulMiser } from "../../007/characters/154-scrooge-mcduck-resourceful-miser";
import { handintheboxSidsToy } from "../../012/characters/114-hand-in-the-box-sids-toy";

const restrictor = createMockAction({
  id: "b3-restrictor", name: "No Characters", cost: 1,
  abilities: [{ type: "action", effect: { type: "restriction", restriction: "cant-play-characters", target: "OPPONENTS", duration: "until-start-of-next-turn" } }],
});
const it1 = createMockItem({ id: "b3-i1", name: "I1", cost: 1 });
const it2 = createMockItem({ id: "b3-i2", name: "I2", cost: 1 });
const it3 = createMockItem({ id: "b3-i3", name: "I3", cost: 1 });
const it4 = createMockItem({ id: "b3-i4", name: "I4", cost: 1 });
const toyDiscard = createMockCharacter({ id: "b3-toy", name: "Toy", cost: 1, classifications: ["Storyborn", "Toy"] });
const plain = createMockCharacter({ id: "b3-plain", name: "Plain", cost: 1 });

const mkGame = (restricted: boolean) => {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [belleApprenticeInventor, scroogeMcduckResourcefulMiser, handintheboxSidsToy, plain], play: [it1, it2, it3, it4], discard: [toyDiscard], inkwell: 1, deck: 5 },
    { hand: [restrictor], inkwell: 1, deck: 5 },
  );
  if (restricted) {
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().playCard(restrictor)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  }
  return g;
};
const playable = (g: any) => {
  const moves = g.asPlayerOne().getAvailableMoves().filter((m: any) => m.moveId === "playCard");
  return moves;
};

describe("B3 per-card", () => {
  for (const [name, card] of [["Belle", belleApprenticeInventor], ["Scrooge", scroogeMcduckResourcefulMiser], ["HandInTheBox", handintheboxSidsToy], ["Plain", plain]] as const) {
    it("restricted: " + name + " is not listed by getAvailableMoves playCard", () => {
      const g = mkGame(true);
      const id = String(g.findCardInstanceId(card, "hand", PLAYER_ONE));
      const ids = new Set(playable(g).flatMap((x: any) => (x.selectableCardIds ?? []).map(String)));
      expect(ids.has(id)).toBe(false);
    });
  }
});
