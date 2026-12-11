import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { pawpsicle } from "../../002/items/169-pawpsicle";
import { hiddenTrap } from "../../011/items/170-hidden-trap";

const opp = createMockCharacter({ id: "b2f-opp", name: "Opp", cost: 2, strength: 4, willpower: 4 });

describe("B2 / BUG-31 Hidden Trap", () => {
  it("B2: item in play, no opposing characters: enumerate offers activateAbility choiceIndex 0", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle], deck: 3 });
    expect(g.asPlayerOne().getAvailableMoves().some((m: any) => m.moveId === "activateAbility")).toBe(true); // control
    const e = g.getServerEngine().enumerateAutomatedActionsForCurrentActor({});
    const act = (e.candidates ?? []).filter((c: any) => c.family === "activateAbility");
    expect(act.map((c: any) => c.choiceIndex)).toContain(0);
  });
  it("B2 control: manual activateAbility choiceIndex 0 works in the same state", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle], deck: 3 });
    expect(g.asPlayerOne().activateAbility(hiddenTrap, { choiceIndex: 0, targets: [pawpsicle] })).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(pawpsicle)).toBe("discard");
  });
  it("B2: bot with item + opposing character in play can pick mode 0 (candidates include choiceIndex 0)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    const e = g.getServerEngine().enumerateAutomatedActionsForCurrentActor({});
    expect((e.candidates ?? []).filter((c: any) => c.family === "activateAbility").map((c: any) => c.choiceIndex)).toContain(0);
  });
  it("BUG-31: player answers the mode prompt with 0 (banish chosen item)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    expect(g.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    const [prompt] = g.asPlayerOne().getPendingEffects();
    expect(prompt?.selectionContext).toMatchObject({ kind: "choice-selection", options: [expect.objectContaining({ index: 0, legal: true }), expect.objectContaining({ index: 1, legal: true })] }); // control: prompt says both legal
    expect(g.asPlayerOne().respondWithChoice(0)).toBeSuccessfulCommand();
  });
  it("BUG-31 control: mode 1 answered via prompt works", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    expect(g.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().respondWithChoice(1)).toBeSuccessfulCommand();
  });
});
