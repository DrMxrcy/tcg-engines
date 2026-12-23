---
id: 244
title: Lorcana: "can't ready at the start of their next turn" ends too early on your own character (King of Hearts and three more)
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 244: Lorcana: "can't ready at the start of their next turn" ends too early on your own character (King of Hearts and three more)
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Used on your own character, the restriction ends before its ready step. Traced, not run.
- **Expected:** It covers the next ready step of that character's owner.
- **Repro steps:** King of Hearts (005/057), Pot of Honey (011/067), They Never Come Back (008/078), Lose the Way (006/063) on your own character.

## 🩺 Root Cause
- **Culprit:** the four card files and lorcana-engine/src/rules/effect-registry.ts:140
- **Why:** They use until-start-of-next-turn instead of their-next-turn.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the restriction on an opposing character changes (plan 196).

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Use their-next-turn on the four cards and their reprints.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
