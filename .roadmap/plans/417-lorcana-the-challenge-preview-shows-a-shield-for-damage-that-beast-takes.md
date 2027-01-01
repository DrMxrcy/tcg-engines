---
id: 417
title: Lorcana: the challenge preview shows a shield for damage that Beast takes
type: bug
version: 0.8.12
status: done
created: 2026-12-31
foundIn: 411
---

# 🐛 Plan 417: Lorcana: the challenge preview shows a shield for damage that Beast takes
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.12: fc5795f55 (plan 411) compares the emptied amount with the full one, so both damage-is-reduced flags are true for redirected damage and the screen shows a shield.
- **Expected:** The shield shows only when Resist or the like lowered the damage.
- **Repro steps:** Preview a challenge against a character without Resist whose player also has Beast - Selfless Protector in play.

## 🩺 Root Cause
- **Culprit:** `computeChallengeDamageResult` in `challenge-rules.ts`.
- **Why:** Plan 411 set the amount on the first character to 0, and the flags compared that amount with the full damage. They now compare the amount before it moves.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 No shield when the damage only moves, a shield when Resist lowered it, for the attacker and the defender.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 The no-shield test fails on the 3c37dcf76 engine and passes on c51dac4fb. The Resist case passes on both.
- **Fails if:** damage lowered by Resist loses its shield.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 172-beast-selfless-protector.test.ts: 'no shield for damage that only moves to Beast' fails on the 3c37dcf76 engine. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: c51dac4fb. Found by the independent release review; the fix itself was self-reviewed. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full run on c51dac4fb (fivem): engine 2132 pass / 0 fail, cards 12516 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0, simulator 1619 / 0, type checks clean. Random real-card games: 300 from 140000, clean. Bot games: 100 with 2 players and 40 with 4 play out the same as on 3c37dcf76, no issues. Audit repro: the same 8 known failures. (2026-12-31)
