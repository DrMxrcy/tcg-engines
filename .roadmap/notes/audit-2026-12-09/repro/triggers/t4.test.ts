import { describe, expect, it } from "bun:test";
import { CANONICAL_PLAYER_ONE, CANONICAL_PLAYER_TWO, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";

const P1 = CANONICAL_PLAYER_ONE as any;
const P2 = CANONICAL_PLAYER_TWO as any;

function fresh() {
  const e = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: 0, deck: 60 },
    { hand: 0, deck: 60 },
    { skipPreGame: false },
  );
  expect(e.asLorcanaPlayerOne().chooseFirstPlayer(P1).success).toBe(true);
  return e;
}

describe("T4 alterHand", () => {
  it("(a) shuffles the deck after a mulligan (CR 2.2.2.3)", () => {
    const e = fresh();
    const handBefore = e.getCardInstanceIdsInZone("hand", P1);
    const deckBefore = e.getCardInstanceIdsInZone("deck", P1);
    expect(handBefore.length).toBe(7);
    const M = handBefore.slice(0, 4);
    expect(e.asLorcanaPlayerOne().mulligan(M).success).toBe(true);
    const handAfter = e.getCardInstanceIdsInZone("hand", P1);
    const deckAfter = e.getCardInstanceIdsInZone("deck", P1);
    // control: hand is 7 again, deck 53 again
    expect(handAfter.length).toBe(7);
    expect(deckAfter.length).toBe(53);
    const drawn = handAfter.filter((id) => !handBefore.includes(id));
    const restBefore = deckBefore.filter((id) => !drawn.includes(id) && !M.includes(id));
    const restAfter = deckAfter.filter((id) => !M.includes(id));
    console.log("T4a drawn", drawn.length, "M-pos", M.map((m) => deckAfter.indexOf(m)).join(","), "relorder-equal", JSON.stringify(restBefore) === JSON.stringify(restAfter));
    // Shuffled deck: relative order of untouched cards must change (probability of equality ~ 0)
    expect(JSON.stringify(restAfter)).not.toBe(JSON.stringify(restBefore));
  });

  it("(b) duplicate card ids in cardsToMulligan must not grow the hand", () => {
    const e = fresh();
    const hand = e.getCardInstanceIdsInZone("hand", P1);
    const dup = hand[0]!;
    const r = e.asLorcanaPlayerOne().mulligan([dup, dup]);
    console.log("T4b result", JSON.stringify(r).slice(0, 200));
    const after = e.getCardInstanceIdsInZone("hand", P1);
    console.log("T4b hand size", after.length);
    // rule: hand is 7 after altering (CR 2.2.2.1: draw until 7); duplicate must be rejected or deduped
    expect(after.length).toBe(7);
  });

  it("(c) P1 must not be able to alter P2's hand", () => {
    const e = fresh();
    const p2Hand = e.getCardInstanceIdsInZone("hand", P2);
    const p2Deck = e.getCardInstanceIdsInZone("deck", P2);
    const r = e.executeMoveForView(P1 as any, "alterHand", {
      args: { playerId: P2, cardsToMulligan: p2Hand.slice(0, 3) },
    } as any);
    console.log("T4c result", JSON.stringify(r).slice(0, 300));
    const p2HandAfter = e.getCardInstanceIdsInZone("hand", P2);
    console.log("T4c p2 hand changed", JSON.stringify(p2HandAfter) !== JSON.stringify(p2Hand), "p2 pending", JSON.stringify(e.getAuthoritativeState().ctx.status.pendingMulligan));
    // control: engine accepted a well-formed own-hand mulligan path elsewhere (see (a)); here P2's hand must stay unchanged
    expect(JSON.stringify(p2HandAfter)).toBe(JSON.stringify(p2Hand));
    expect(JSON.stringify(e.getCardInstanceIdsInZone("deck", P2))).toBe(JSON.stringify(p2Deck));
  });
});
