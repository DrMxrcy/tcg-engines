---
id: 411
title: Lorcana: the challenge preview shows damage on the defender that Beast takes
type: bug
version: 0.8.12
status: done
created: 2026-12-31
bugsFound: 416, 417, 418
---

# 🐛 Plan 411: Lorcana: the challenge preview shows damage on the defender that Beast takes
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: computeChallengeDamageResult in challenge-rules.ts keeps the amount and drops the new target, so the preview puts redirected damage on the first defender. The challenge itself puts it on Beast. The same in v0.8.10.
- **Expected:** The preview, and the game log, show the damage on the character that takes it.
- **Repro steps:** Challenge a character whose player also has Beast - Selfless Protector in play.

## 🩺 Root Cause
- **Culprit:** `computeChallengeDamageResult` in `challenge-rules.ts`; for the log, the events in `challenge.ts` and `damage.ts`.
- **Why:** Both used the amount after replacement effects and ignored that the target had changed.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Preview and game log leave the damage off the challenged character; the log puts it on Beast.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 The 2 preview tests and the log test fail on the old code and pass on the fix.
- **Fails if:** the real damage of a challenge changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 172-beast-selfless-protector.test.ts: both preview tests fail on the e4e76d80b engine. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: fc5795f55 for the preview. An independent read-only review (Sonnet) of a6c9783ae..fc5795f55 confirmed it. It also found that the game log named the wrong character: fixed in 3c37dcf76 with a test that fails without it (self-reviewed). (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full run on 3c37dcf76 (fivem): engine 2132 pass / 0 fail, cards 12512 / 0 (12494 before), server-adapter 60 / 0, interaction 61 / 0, types 79 / 0, simulator 1619 / 0, type checks clean. Random real-card games: 600 from 120000 on fc5795f55 and 300 from 130000 on 3c37dcf76, all clean. (2026-12-31)
