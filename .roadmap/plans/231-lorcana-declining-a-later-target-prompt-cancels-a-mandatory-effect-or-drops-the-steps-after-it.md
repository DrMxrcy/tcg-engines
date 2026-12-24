---
id: 231
title: Lorcana: declining a later target prompt cancels a mandatory effect or drops the steps after it
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 231: Lorcana: declining a later target prompt cancels a mandatory effect or drops the steps after it
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** From step 2 on, a staged sequence is treated as optional and a decline drops the targets already chosen. Traced, not run.
- **Expected:** A mandatory step cannot be declined; declining a real "may" still runs the steps after it.
- **Repro steps:** Answer the second prompt of a mandatory two-target effect with resolveOptional: false.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/resolve-effect.ts:1348-1373, :1449
- **Why:** originatesFromOptional is taken from resolveOptional, which is forced to true when targets are sent. The decline path also skips the continuation.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 41852c6d8: declining the second target of a mandatory effect is refused, and the steps after a declined "you may" still happen
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 decline-staged-target-prompt.test.ts: 3 of 4 fail on the old code, 4 pass on 41852c6d8. The fourth proves a real "you may" can still be declined at its second target
- **Fails if:** a real "you may" can no longer be declined.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduced both parts with mock cards on the old code (2026-12-24)
- [x] Step 2: Carry the pending effect's own flag forward and run the continuation after a decline.
  > evidence: 41852c6d8: the prompt inherits whether it can be declined, and each prompt of a "you may" stores the steps after it (continuation.afterDecline), without the ones inside it. Self-review: spec and quality pass; the independent review of the shared resolver is done with the version review (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem on ink/app c25335595: engine 1891 pass 0 fail, cards 12050 pass 0 fail, adapter 52 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** v0.8.3 release review: declining at the target prompt used up a "once" ability (Ares - God of War), because the steps after the decline counted as a full resolution (CR 6.1.13.2). Fixed in ink/app 715b65ace, with a test that fails on 890e74980.
