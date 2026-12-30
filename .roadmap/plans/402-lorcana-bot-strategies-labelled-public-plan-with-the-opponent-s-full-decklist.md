---
id: 402
title: Lorcana: bot strategies labelled public plan with the opponent's full decklist
type: bug
version: 0.9.0
status: planned
created: 2026-12-30
---

# 🐛 Plan 402: Lorcana: bot strategies labelled public plan with the opponent's full decklist
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** `strategy-registry.ts` lists board-control-lore-race and aggressive-board-control-lore-race as `public`. The strategy objects carry no `informationPolicy`, and `planAutomatedActions` uses `strategy.informationPolicy ?? "oracle"`, so they plan with the opponent's full decklist. `deck-profile.ts` has the same default. The two test-only strategies have the same gap.
- **Expected:** a strategy labelled public plans from public information; full information must be asked for.
- **Repro steps:** plan a move with `boardControlLoreRaceAutomatedActionStrategy` and a trace sink; the trace says `informationPolicy: "oracle"`.

## 🩺 Root Cause
- **Culprit:** `createLoreRaceAutomatedActionStrategy` (`automation/strategy/composer.ts`) returns only a name and a ranking function.
- **Why:** the registry row and the object can disagree and nothing compares them. The app stamps the policy itself (`asFair`, project-ink plan 778), which this fix makes unnecessary.

## ✅ Acceptance
- **Passes when:** a test over the whole registry proves that each row and its strategy object state the same policy, and that the trace of every public strategy says fair
- **Passes when:** the name-a-card list (`buildNamedCardCandidates`) is checked for the same leak, and fixed or shown to be clean
- **Passes when:** engine and card suites at zero failures; the match runner gives fair against the old default and the number is recorded
- **Fails if:** the strategies registered as oracle change

## 🛠️ Checklist
- [ ] Step 1: Registry test that fails on the old code -> target: strategy-registry.test.ts
- [ ] Step 2: State the policy on the objects; decide whether a missing policy should mean fair, and check every caller that relies on the default -> target: automation/strategy, planner.ts, deck-profile.ts
- [ ] Step 3: Suites and match runner -> target: this plan
