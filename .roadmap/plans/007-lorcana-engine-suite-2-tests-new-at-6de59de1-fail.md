---
id: 7
title: Lorcana engine suite: 2 tests new at 6de59de1 fail
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 7: Lorcana engine suite: 2 tests new at 6de59de1 fail
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** 2 engine tests, new at 6de59de1, fail: `src/testing/promotion-review-boundaries.test.ts` "a controller can choose an opponent's discard"; `src/runtime-game/definition.test.ts` "normal match admission rejects additional seats". The app always seats two, so the second may be a stale expectation; the first may be a real choice-ownership gap.
- **Expected:** each failure classified (engine bug, test bug, or app-irrelevant) with evidence.
- **Repro steps:** run the engine suite (bun) at 6de59de1: 1390 pass, 2 fail.

## 🩺 Root Cause
- **Culprit:** not yet diagnosed. App RULES.md #750 exception lists both by name; the app evidence is `.roadmap/notes/2026-11-11-sweep-3/pin-readiness.md` section 1.
- **Why:** unknown. A controller choosing an opponent's discard matters to the app (Anna - Diplomatic Queen's discard mode, other opponent-choice cards), so step 1 checks that first.

## ✅ Acceptance
- **Passes when:** each of the two failures has a written root cause on this item
  > accepted: 2026-12-03 root causes for both written in the ruling
- **Passes when:** each is fixed (engine or test) with the suite red-to-green, or recorded as upstream's to decide with an issue draft for owner review
  > accepted: 2026-12-03 discard: fixed bbd2dabec, red to green; seats: recorded as upstream's, issue draft .roadmap/notes/upstream-issue-draft-match-admission-seats.md
- **Fails if:** a third engine failure appears

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Reproduce both engine failures and diagnose each -> target: src/testing/promotion-review-boundaries.test.ts, src/runtime-game/definition.test.ts
  > evidence: hp bun 6de59de1c: discard test fails "A player must choose their own card to discard" (INVALID_ACTION_TARGET); seat test "Received function did not throw". Both diagnosed in the ruling. (2026-12-03)
- [x] Step 2: Fix the engine or the test per diagnosis, one branch per failure off upstream main -> target: per diagnosis
  > evidence: fix/lorcana-controller-chosen-opponent-discard bbd2dabec: one condition in resolve-effect.ts; promotion-review-boundaries 10 pass 0 fail (was 1 fail); engine types 0; fmt clean. verifier (sonnet): CONFIRMED, own-card rejection still enforced by analyzeEffectTargets, no card changes. Seat test: issue draft for owner. (2026-12-03)
- [x] Step 3: Verify: engine suite fail count drops, card suite unchanged
  > evidence: hp bun on bbd2dabec: engine 1372 pass / 1 fail (seat test only), cards 10537 / 36 = baseline; 0 new failures (2026-12-03)

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Root causes. (1) "a controller can choose an opponent's discard": engine bug. resolve-effect.ts optional-selection validation rejected any discard target not owned by the chooser, ignoring chosenBy:"you"; fixed on fix/lorcana-controller-chosen-opponent-discard. No current card reaches this path (verifier scan), so the app sees no change. (2) "normal match admission rejects additional seats": the test expects initializeMatchState to throw "exactly 2 players" for 3 seats; no such guard exists in the public export (test ahead of code). The CR allow multiplayer, so the intended rule is upstream's to decide; the app always seats 2. Issue draft: .roadmap/notes/upstream-issue-draft-match-admission-seats.md (owner OK needed to post).
- **Ruling (2026-12-04, claude):** Seat-guard question posted upstream with owner OK: https://github.com/TheCardGoat/tcg-engines/issues/241
