---
id: 248
title: Lorcana: Sing Together is offered while its player can't play actions
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 248: Lorcana: Sing Together is offered while its player can't play actions
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The song is listed, then should be refused. Listing traced, refusal not run.
- **Expected:** A song that can't be played is not offered.
- **Repro steps:** List moves with a Sing Together song under Pete - Games Referee.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/lorcana-engine-base.ts:5848
- **Why:** The option uses singer values only, without validation.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 a Sing Together song is not offered under Pete - Games Referee, and the reason is PLAYER_PLAY_RESTRICTED.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the available-moves test fails on the old engine and passes on 3ed6ab535.
- **Fails if:** a legal Sing Together disappears.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the available-moves test fails on the old engine and passes on 3ed6ab535. (2026-12-24)
- [x] Step 2: Validate one concrete singer set before offering it.
  > evidence: The whole eligible group is validated before the option is offered; the existing legal Sing Together tests pass. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app 3ed6ab535 on fivem 2026-12-24: engine 1906 pass / 0 fail, cards 12060 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
