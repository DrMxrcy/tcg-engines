import type {
  AutomatedActionCandidate,
  AutomatedActionCandidateSummary,
  AutomatedActionPlanningContext,
} from "./types";
import {
  AGGRESSIVE_BOARD_CONTROL_LORE_RACE_HEURISTIC_PREFERENCES,
  BOARD_CONTROL_LORE_RACE_HEURISTIC_PREFERENCES,
  DEFAULT_LORE_RACE_HEURISTIC_PREFERENCES,
  LEGACY_LORE_RACE_HEURISTIC_PREFERENCES,
  createLoreRaceAutomatedActionStrategy,
  inkFirstForDearerCard,
  preferInkThatKeepsShiftLines,
  summarizeLoreRaceCandidates,
} from "./strategy";

export function summarizeLegacyLoreRaceCandidates(
  context: AutomatedActionPlanningContext,
  candidates: readonly AutomatedActionCandidate[],
): AutomatedActionCandidateSummary[] {
  return summarizeLoreRaceCandidates(context, candidates, LEGACY_LORE_RACE_HEURISTIC_PREFERENCES);
}

export function summarizeDefaultLoreRaceCandidates(
  context: AutomatedActionPlanningContext,
  candidates: readonly AutomatedActionCandidate[],
): AutomatedActionCandidateSummary[] {
  return summarizeLoreRaceCandidates(context, candidates, DEFAULT_LORE_RACE_HEURISTIC_PREFERENCES);
}

export function summarizeBoardControlLoreRaceCandidates(
  context: AutomatedActionPlanningContext,
  candidates: readonly AutomatedActionCandidate[],
): AutomatedActionCandidateSummary[] {
  // Measured for this strategy only: it wins more with the pass, while
  // best-deck-aware-lore-race won slightly less with it (plan 211).
  return inkFirstForDearerCard(
    context,
    preferInkThatKeepsShiftLines(
      context,
      summarizeLoreRaceCandidates(
        context,
        candidates,
        BOARD_CONTROL_LORE_RACE_HEURISTIC_PREFERENCES,
      ),
    ),
  );
}

export function summarizeAggressiveBoardControlLoreRaceCandidates(
  context: AutomatedActionPlanningContext,
  candidates: readonly AutomatedActionCandidate[],
): AutomatedActionCandidateSummary[] {
  return inkFirstForDearerCard(
    context,
    summarizeLoreRaceCandidates(
      context,
      candidates,
      AGGRESSIVE_BOARD_CONTROL_LORE_RACE_HEURISTIC_PREFERENCES,
    ),
  );
}

export const legacyLoreRaceAutomatedActionStrategy = createLoreRaceAutomatedActionStrategy(
  "legacy-lore-race",
  summarizeLegacyLoreRaceCandidates,
);

export const defaultLoreRaceAutomatedActionStrategy = createLoreRaceAutomatedActionStrategy(
  "default-lore-race",
  summarizeDefaultLoreRaceCandidates,
);

export const boardControlLoreRaceAutomatedActionStrategy = createLoreRaceAutomatedActionStrategy(
  "board-control-lore-race",
  summarizeBoardControlLoreRaceCandidates,
);

export const aggressiveBoardControlLoreRaceAutomatedActionStrategy =
  createLoreRaceAutomatedActionStrategy(
    "aggressive-board-control-lore-race",
    summarizeAggressiveBoardControlLoreRaceCandidates,
  );
