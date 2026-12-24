import { describe, expect, it } from "bun:test";
import type { CardInstanceId, PlayerId } from "#core";
import {
  allowPartialSelection,
  validateAndNormalizeTargetSelection,
  type TargetAnalysis,
} from "../target-analysis";

const [A, B, C, D] = ["card-a", "card-b", "card-c", "card-d"] as CardInstanceId[] as [
  CardInstanceId,
  CardInstanceId,
  CardInstanceId,
  CardInstanceId,
];
const PLAYER = "player_two" as PlayerId;

type Slot = NonNullable<TargetAnalysis["cardSlots"]>[number];
const slot = (candidateIds: CardInstanceId[], min: number, max: number): Slot => ({
  candidateIds,
  minSelections: min,
  maxSelections: max,
});

function analysis(cardSlots: Slot[], playerCandidates: PlayerId[] = []): TargetAnalysis {
  const sum = (key: "minSelections" | "maxSelections") =>
    cardSlots.reduce((total, part) => total + part[key], playerCandidates.length);
  return {
    targetDsl: [],
    cardCandidates: [...new Set(cardSlots.flatMap((part) => part.candidateIds))],
    playerCandidates,
    allowedZones: ["play"],
    minSelections: sum("minSelections"),
    maxSelections: sum("maxSelections"),
    requiresExplicitSelection: true,
    allowsDeferredResolutionWithoutInitialSelection: false,
    allowDuplicateTargets: true,
    cardSlots,
  };
}

const isValid = (targets: string[], from: TargetAnalysis) =>
  validateAndNormalizeTargetSelection(targets, from).valid;

// Plan 294.
describe("the parts of an effect that chosen cards fill", () => {
  it("refuses an answer that skips a required part and fills a later one", () => {
    const parts = analysis([slot([A], 1, 1), slot([B, C], 0, 2)]);
    expect(isValid([B], parts)).toBe(false);
    expect(isValid([B, C], parts)).toBe(false);
    expect(isValid([A], parts)).toBe(true);
    expect(isValid([A, B], parts)).toBe(true);
    expect(isValid([B, A], parts)).toBe(true);
    expect(isValid([A, B, C], parts)).toBe(true);
  });

  it("gives a card two parts can take to the required one", () => {
    const parts = analysis([slot([A, B], 0, 1), slot([A], 1, 1)]);
    expect(isValid([A], parts)).toBe(true);
    expect(isValid([A, B], parts)).toBe(true);
    const overlapping = analysis([slot([A, B], 1, 1), slot([A, B, C], 0, 1)]);
    expect(isValid([A], overlapping)).toBe(true);
    expect(isValid([C], overlapping)).toBe(false);
    expect(isValid([C, B], overlapping)).toBe(true);
  });

  it("still resolves when the first part has no legal card, or too few", () => {
    expect(isValid([B], analysis([slot([], 0, 1), slot([B], 1, 1)]))).toBe(true);
    const short = { ...analysis([slot([A], 2, 2), slot([B], 0, 1)]), minSelections: 1 };
    expect(isValid([A, B], short)).toBe(true);
    expect(isValid([B], short)).toBe(false);
  });

  it("does not count a chosen player as a card", () => {
    const parts = analysis([slot([A, B], 1, 1), slot([C, D], 1, 1)], [PLAYER]);
    // The first part is answered now, the second one at a later prompt.
    expect(isValid([PLAYER, A], allowPartialSelection(parts, [PLAYER, A]))).toBe(true);
    // The player does not open the second part for a card.
    expect(isValid([PLAYER, C], allowPartialSelection(parts, [PLAYER, C]))).toBe(false);
    expect(isValid([PLAYER, A, C], allowPartialSelection(parts, [PLAYER, A, C]))).toBe(true);
  });
});
