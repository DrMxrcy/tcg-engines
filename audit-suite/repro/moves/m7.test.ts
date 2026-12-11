import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockLocation } from "@tcg/lorcana-engine/testing";
import { peterPanNeverLandPrankster } from "../../006/characters/085-peter-pan-never-land-prankster";

const loc = createMockLocation({ id: "m7-loc", name: "M7 Loc", cost: 1, willpower: 5, lore: 2 });
const quester = createMockCharacter({ id: "m7-quester", name: "M7 Quester", cost: 1, strength: 1, willpower: 3, lore: 2 });
const watcher = createMockCharacter({
  id: "m7-watcher", name: "M7 Watcher", cost: 1, strength: 1, willpower: 3, lore: 1,
  abilities: [{
    id: "m7-w1", name: "WATCH", text: "Whenever you gain lore, draw a card.", type: "triggered",
    trigger: { event: "gain-lore", on: "YOU", timing: "whenever" },
    effect: { type: "draw", amount: 1, target: "CONTROLLER" },
  }] as never,
});

describe("M7 Peter Pan can't gain lore", () => {
  it("control: quest blocked by Peter (no lore from quest)", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }], deck: 3 },
      { play: [{ card: quester, isDrying: false }], deck: 3 },
    );
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const r = t.asPlayerTwo().quest(quester);
    expect(t.getLore("player_two")).toBe(0);
    void r;
  });

  it("location start-of-turn lore is blocked too", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }], deck: 3 },
      { play: [loc], deck: 3 },
    );
    expect(t.isExerted(peterPanNeverLandPrankster)).toBe(true);
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.getLore("player_two")).toBe(0);
  });

  it("control: without Peter the location grants lore at start of turn", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 3 }, { play: [loc], deck: 3 });
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.getLore("player_two")).toBe(2);
  });

  it("blocked quest emits no gain-lore trigger (no card drawn)", () => {
    const mk = (withPeter: boolean) => LorcanaMultiplayerTestEngine.createWithFixture(
      { play: withPeter ? [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }] : [], deck: 3 },
      { play: [{ card: quester, isDrying: false }, watcher], deck: 5 },
    );
    const hand = (t: LorcanaMultiplayerTestEngine) => t.getCardInstanceIdsInZone("hand", "player_two").length;
    const c = mk(false);
    expect(c.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const h0 = hand(c);
    expect(c.asPlayerTwo().quest(quester)).toBeSuccessfulCommand();
    expect(c.getLore("player_two")).toBe(2); // control: lore gained
    expect(hand(c)).toBe(h0 + 1); // control: trigger drew
    const t = mk(true);
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const h1 = hand(t);
    t.asPlayerTwo().quest(quester);
    expect(t.getLore("player_two")).toBe(0); // blocked
    expect(hand(t)).toBe(h1); // rule: no lore gained -> no trigger
  });
});
