---
id: 19
title: Lorcana: multi-card filtered scries may still stall the automated planner after the #235 fix (Abby Park, Fred, Belle, Mama Imelda, Roxanne)
type: bug
version: 0.1.0
status: planned
created: 2026-12-03
---

# 🐛 Plan 19: Lorcana: multi-card filtered scries may still stall the automated planner after the #235 fix (Abby Park, Fred, Belle, Mama Imelda, Roxanne)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed (app plan #751, measured on upstream 6de59de1):** after the one-line #235 fix, applied in scratch, single-card scries worked but multi-card filtered scries still deadlocked: Abby Park (set14 #104), Fred - Assembling the Team (#76), Belle - Accomplished Mystic (#75); Mama Imelda (#51) and Roxanne (#124) built no candidate at all. The bot cannot act and cannot pass (`blocked: no-candidates`, `PASS_TURN_DECISION_PENDING`); after three unchanged observations the engine's repeated-state guard (`automation/deadlock.ts`, `AUTOMATED_ACTION_REPEAT_DEADLOCK_THRESHOLD = 3`) concedes for the bot. 67 of 150 Set 14-only and 19 of 150 sets 9-13 scripted games conceded on a scry.
- **Expected:** every look-at-top decision has candidates the engine accepts, so the planner never stalls.
- **Repro steps:** NOT YET RE-MEASURED on febf86cc6 (which holds the #235 fix). Step 1 reproduces each card on febf86cc6 first; if all pass, close this item with the evidence.

## 🩺 Root Cause
- **Culprit:** unknown on febf86cc6. At 6de59de1: `automation/planner.ts` builds scry answers from the wrong end of the deck (#235, fixed) and, for filtered multi-card looks, produces no accepted candidate (the "interaction" with the app's #751 fallback, which strips candidates naming unrevealed cards and synthesizes one from `selectionContext.revealedCardIds`).
- **Why:** the app's fallback keeps its bots alive either way; this item decides whether the planner itself still needs work so the fallback can go back to a safety net.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule
- **Passes when:** each of cards 51, 75, 76, 104, 124 (and 138, 148, 153, 157) finishes the planner's turn on a fork branch off upstream main with no concede, with the app's fallback absent

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [ ] Step 1: Reproduce each named card through the planner on febf86cc6 and on upstream main -> target: lorcana-engine/src/automation tests (new scratch test)
- [ ] Step 2: If any still stalls, fix the planner so a legal answer is always produced -> target: automation/planner.ts
- [ ] Step 3: Verify: suites show no new failure; tell the app owner whether its #751 fallback is still needed
