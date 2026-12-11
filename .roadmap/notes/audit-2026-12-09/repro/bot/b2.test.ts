import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { pawpsicle } from "../../002/items/169-pawpsicle";
import { hiddenTrap } from "../../011/items/170-hidden-trap";
import { megabot } from "../../006/items/098-megabot";

const opp = createMockCharacter({ id: "b2-opp", name: "Opp", cost: 2, strength: 4, willpower: 4 });
const dmgOpp = createMockCharacter({ id: "b2-dmgopp", name: "DmgOpp", cost: 2, strength: 4, willpower: 4 });

const summarize = (e: any) => (e.candidates ?? []).map((c: any) => ({ f: c.family, m: c.mode ?? c.choiceIndex, t: [...(c.targets ?? [])].map(String), s: String(c.sourceCardId ?? c.cardId ?? ""), keys: Object.keys(c).join(",") }));

describe("B2 planner or-mode", () => {
  for (const [label, p1extra, p2play] of [
    ["item on opp side, no opposing chars", [], [pawpsicle]],
    ["item on own side, no opposing chars", [pawpsicle], []],
  ] as const) {
    it("Hidden Trap enumerates activateAbility: " + label, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [hiddenTrap, ...p1extra], deck: 3 },
        { play: [...p2play], deck: 3 },
      );
      const trapId = game.findCardInstanceId(hiddenTrap, "play", PLAYER_ONE);
      // control: the manual move works with mode 0
      const moves = game.asPlayerOne().getAvailableMoves().filter((m: any) => m.moveId === "activateAbility");
      console.log("moves", label, JSON.stringify(moves).slice(0, 300));
      expect(moves.length).toBeGreaterThan(0);
      const e = game.getServerEngine().enumerateAutomatedActionsForCurrentActor({});
      console.log("cands", label, JSON.stringify(summarize(e)), JSON.stringify((e as any).diagnostics ?? []).slice(0, 800));
      const act = (e.candidates ?? []).filter((c: any) => c.family === "activateAbility");
      expect(act.length).toBeGreaterThan(0);
    });
  }
  it("Hidden Trap control: manual choiceIndex 0 works with item on own side", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap, pawpsicle], deck: 3 }, { deck: 3 });
    expect(game.asPlayerOne().activateAbility(hiddenTrap, { choiceIndex: 0, targets: [pawpsicle] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardZone(pawpsicle)).toBe("discard");
  });
  it("Hidden Trap, opposing char + item present: enumerates activateAbility (control)", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    const e = game.getServerEngine().enumerateAutomatedActionsForCurrentActor({});
    console.log("cands-ctrl", JSON.stringify(summarize(e)));
    expect((e.candidates ?? []).filter((c: any) => c.family === "activateAbility").length).toBeGreaterThan(0);
  });
});

describe("BUG-31 player path both modes", () => {
  it("Hidden Trap: both modes offered legal, mode 0 resolves", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    expect(game.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    const [prompt] = game.asPlayerOne().getPendingEffects();
    console.log("trap prompt", JSON.stringify(prompt?.selectionContext).slice(0, 600));
    expect(prompt?.selectionContext).toMatchObject({ kind: "choice-selection", options: [expect.objectContaining({ index: 0, legal: true }), expect.objectContaining({ index: 1, legal: true })] });
    expect(game.asPlayerOne().respondWithChoice(0)).toBeSuccessfulCommand();
    const [t] = game.asPlayerOne().getPendingEffects();
    console.log("trap target prompt", JSON.stringify(t?.selectionContext).slice(0, 400));
    expect(game.asPlayerOne().resolveNextPending({ targets: [pawpsicle] })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardZone(pawpsicle)).toBe("discard");
    expect(game.asPlayerOne().getCardZone(hiddenTrap)).toBe("discard");
  });
  it("Hidden Trap: mode 1 resolves", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    expect(game.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().respondWithChoice(1)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ targets: [opp] })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardStrength(opp)).toBe(2);
  });
  it("MegaBot: both modes legal, mode 0 resolves", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [megabot], deck: 3 }, { play: [pawpsicle, { card: dmgOpp, damage: 1 }], deck: 3 });
    expect(game.asPlayerOne().activateAbility(megabot)).toBeSuccessfulCommand();
    const [prompt] = game.asPlayerOne().getPendingEffects();
    expect(prompt?.selectionContext).toMatchObject({ kind: "choice-selection", options: [expect.objectContaining({ index: 0, legal: true }), expect.objectContaining({ index: 1, legal: true })] });
    expect(game.asPlayerOne().respondWithChoice(0)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ targets: [pawpsicle] })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardZone(pawpsicle)).toBe("discard");
  });
  it("MegaBot automated enumerate: item only, no damaged character", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [megabot], deck: 3 }, { play: [pawpsicle], deck: 3 });
    const e = game.getServerEngine().enumerateAutomatedActionsForCurrentActor({});
    expect((e.candidates ?? []).filter((c: any) => c.family === "activateAbility").length).toBeGreaterThan(0);
  });
});
