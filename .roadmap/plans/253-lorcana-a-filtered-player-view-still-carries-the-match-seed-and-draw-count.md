---
id: 253
title: Lorcana: a filtered player view still carries the match seed and draw count
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 253: Lorcana: a filtered player view still carries the match seed and draw count
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** filterRandom (core/runtime/view-filter.ts:290) and core/runtime/security.ts:349 copy random.seed and random.draws into player and spectator views, so a client could predict every shuffle and random pick. Found by the automated commit security review of plan 228, read in code, not run. The app is not exposed: hidden-info.ts deletes ctx.random for every viewer. Older than v0.8.2.
- **Expected:** A player or spectator view has an empty seed and a draw count of 0.
- **Repro steps:** Set a seed and draw count on a state, then call `filterMatchView` for a player and for a spectator.

## 🩺 Root Cause
- **Culprit:** `filterRandom` in core/runtime/view-filter.ts and `StateSanitizer.forLogging` in core/runtime/security.ts
- **Why:** Only the generator state was removed. The seed and the draw count are enough to rebuild it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 view-filter.test.ts "gives no viewer the seed or the draw count": fails on the old engine, passes on the new one
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 view-filter.test.ts "gives no viewer the seed or the draw count": fails on the old engine, passes on the new one
- **Fails if:** a client, replay or test needs the seed from a filtered view.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: view-filter.test.ts "gives no viewer the seed or the draw count": fails on the old engine, passes on the new one (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app e2b6174a2 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: full suites on fivem at 059163204: engine 1907 pass / 0 fail, cards 12069 / 0, adapter 53 / 0; types 0 errors; format and lint clean (2026-12-24)
