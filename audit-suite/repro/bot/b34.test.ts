import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { calhounBattletested } from "../../007/characters/036-calhoun-battle-tested";
import { todCleverFox } from "../../013/characters/081-tod-clever-fox";

const mk = (id: string) => createMockCharacter({ id: "b34-" + id, name: "F-" + id, cost: 1 });
const handA = mk("handA"), handB = mk("handB"), drawn1 = mk("drawn1"), drawn2 = mk("drawn2"), under = mk("under");
const opp = createMockCharacter({ id: "b34-opp", name: "Opp", cost: 3, strength: 5, willpower: 4 });

describe("BUG-34 Calhoun", () => {
  for (const pick of [handA, handB] as const) {
    it("Calhoun discards chosen hand card " + pick.id, () => {
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [calhounBattletested, handA, handB], inkwell: calhounBattletested.cost, deck: 3 },
        { play: [opp], deck: 3 },
      );
      expect(g.asPlayerOne().playCard(calhounBattletested)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().resolvePendingByCard(calhounBattletested, { resolveOptional: true })).toBeSuccessfulCommand();
      const [p] = g.asPlayerOne().getPendingEffects();
      console.log("cal prompt", JSON.stringify(p?.selectionContext).slice(0, 500));
      expect(g.asPlayerOne().resolveNextPending({ targets: [pick] })).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(pick)).toBe("discard");
    });
  }
});

describe("BUG-34 Tod", () => {
  const setup = () => LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [todCleverFox, handA], inkwell: todCleverFox.cost, deck: [under, drawn2, drawn1] },
    { deck: 3 },
  );
  it("Tod: pending after play (inspect)", () => {
    const g = setup();
    expect(g.asPlayerOne().playCard(todCleverFox)).toBeSuccessfulCommand();
    console.log("tod bag", g.asPlayerOne().getBagCount(), "pending", g.asPlayerOne().getPendingEffects().length);
    const r = g.asPlayerOne().resolvePendingByCard(todCleverFox);
    console.log("tod resolve1", JSON.stringify(r).slice(0, 300));
    const [p] = g.asPlayerOne().getPendingEffects();
    console.log("tod prompt", JSON.stringify(p?.selectionContext).slice(0, 700));
    console.log("hand zones", g.asPlayerOne().getCardZone(drawn1), g.asPlayerOne().getCardZone(drawn2), g.asPlayerOne().getCardZone(handA));
  });
  for (const pickName of ["handA", "drawn1", "drawn2"] as const) {
    it("Tod discards " + pickName, () => {
      const g = setup();
      const pick = { handA, drawn1, drawn2 }[pickName];
      expect(g.asPlayerOne().playCard(todCleverFox)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().resolvePendingByCard(todCleverFox)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(drawn1)).toBe("hand"); // control: draw happened
      expect(g.asPlayerOne().resolveNextPending({ targets: [pick] })).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(pick)).toBe("discard");
    });
  }
});
