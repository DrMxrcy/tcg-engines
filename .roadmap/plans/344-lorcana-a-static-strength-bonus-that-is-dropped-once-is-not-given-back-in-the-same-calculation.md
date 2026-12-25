---
id: 344
title: Lorcana: a static strength bonus that is dropped once is not given back in the same calculation
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 302
---

# 🐛 Plan 344: Lorcana: a static strength bonus that is dropped once is not given back in the same calculation
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the independent review of v0.8.5, not reproduced. rules/static-effect-registry.ts:635-646 drops a bonus when the strength falls under its threshold and never adds it again when a later bonus lifts the strength. No printed card that needs this was found.
- **Expected:** The strength bonuses are the same in every order in which the engine looks at the cards.
- **Repro steps:** Four characters whose bonuses depend on the strength of each other; compare all 24 orders of play.

## 🩺 Root Cause
- **Culprit:** rules/static-effect-registry.ts, the pass for bonuses with a strength condition.
- **Why:** A bonus that was switched off once stayed off for the whole calculation, to stop two bonuses that switch each other on and off. A later bonus that lifted the strength again did not bring it back, so the result depended on the order. A bonus now stays off only after as many rounds as there are bonuses.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 all 24 orders give the same strengths
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the test fails on the old code and passes on the fix
- **Fails if:** two bonuses that switch each other on and off keep the calculation running.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: strength-conditional-bonus.test.ts compares all 24 orders of four characters; it fails on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit c5c199952: a bonus stays off only after as many rounds as there are bonuses (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
