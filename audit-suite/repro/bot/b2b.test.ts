import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { pawpsicle } from "../../002/items/169-pawpsicle";
import { hiddenTrap } from "../../011/items/170-hidden-trap";

const opp = createMockCharacter({ id: "b2-opp", name: "Opp", cost: 2, strength: 4, willpower: 4 });

describe("B2b", () => {
  it("dump no-opp candidates and execute", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle], deck: 3 });
    const e: any = game.getServerEngine().enumerateAutomatedActionsForCurrentActor({});
    console.log("FULL", JSON.stringify(e.candidates, null, 0));
    const r: any = game.asServer().takeAutomatedActionForCurrentActor({});
    console.log("TAKE", JSON.stringify({fb: r.fallbackTaken, blocked: r.blocked, ok: r.finalResult?.success, err: r.finalResult?.error}));
    console.log("zones", game.asPlayerOne().getCardZone(hiddenTrap), game.asPlayerTwo().getCardZone(pawpsicle));
  });
  it("with opp: pending choice 0 then state", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    expect(game.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    const r0 = game.asPlayerOne().respondWithChoice(0);
    console.log("CHOICE0", JSON.stringify(r0));
    console.log("PENDING after", JSON.stringify(game.asPlayerOne().getPendingEffects().map((p: any) => p.selectionContext?.kind + ":" + JSON.stringify(p.selectionContext?.cardCandidateIds))));
  });
  it("with opp: activateAbility direct choiceIndex 0 (control, existing-test style)", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 3 }, { play: [pawpsicle, opp], deck: 3 });
    expect(game.asPlayerOne().activateAbility(hiddenTrap, { choiceIndex: 0, targets: [pawpsicle] })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardZone(pawpsicle)).toBe("discard");
  });
});
