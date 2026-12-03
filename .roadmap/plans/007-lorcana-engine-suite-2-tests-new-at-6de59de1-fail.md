---
id: 7
title: Lorcana engine suite: 2 tests new at 6de59de1 fail
type: bug
version: 0.1.0
status: planned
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
- **Passes when:** each is fixed (engine or test) with the suite red-to-green, or recorded as upstream's to decide with an issue draft for owner review
- **Fails if:** a third engine failure appears

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [ ] Step 1: Reproduce both engine failures and diagnose each -> target: src/testing/promotion-review-boundaries.test.ts, src/runtime-game/definition.test.ts
- [ ] Step 2: Fix the engine or the test per diagnosis, one branch per failure off upstream main -> target: per diagnosis
- [ ] Step 3: Verify: engine suite fail count drops, card suite unchanged
