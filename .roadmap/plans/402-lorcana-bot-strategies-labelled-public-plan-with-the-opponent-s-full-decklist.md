---
id: 402
title: Lorcana: bot strategies labelled public plan with the opponent's full decklist
type: bug
version: 0.9.0
status: done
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
  > accepted: 2027-01-01 strategy-registry tests: each row and its object state the same policy, and the trace of every public strategy says fair; they fail on the old code
- **Passes when:** the name-a-card list (`buildNamedCardCandidates`) is checked for the same leak, and fixed or shown to be clean
  > accepted: 2027-01-01 buildNamedCardCandidates reads the cards of the actor only (planner.ts); also confirmed by the independent verifier
- **Passes when:** engine and card suites at zero failures; the match runner gives fair against the old default and the number is recorded
  > accepted: 2027-01-01 Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Fair against the old default: 0.500 (standard error 0) over 1,680 games, identical play
- **Fails if:** the strategies registered as oracle change

## 🛠️ Checklist
- [x] Step 1: Registry test that fails on the old code -> target: strategy-registry.test.ts
  > evidence: strategy-registry.test.ts fails on the old code, passes on a15ef84ae (2027-01-01)
- [x] Step 2: State the policy on the objects; decide whether a missing policy should mean fair, and check every caller that relies on the default -> target: automation/strategy, planner.ts, deck-profile.ts
  > evidence: Policy on the objects, missing policy means fair, callers checked; oracle strategies unchanged (2027-01-01)
- [x] Step 3: Suites and match runner -> target: this plan
  > evidence: Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. (2027-01-01)

## 📊 Result (2027-01-01)
Commit a15ef84ae on `ink/app`. Every registered strategy states its own policy, and a missing policy means fair. The name-a-card list was clean: it reads the actor's own cards only. Fair play against the old default was identical in 1,680 games (0.500, standard error 0), so the app's `asFair` stamp can go and no bot changes.

One thing the fix did not cover turned up in the review of plan 406: the lookahead dealt the opponent's real deck list. Fixed there.
