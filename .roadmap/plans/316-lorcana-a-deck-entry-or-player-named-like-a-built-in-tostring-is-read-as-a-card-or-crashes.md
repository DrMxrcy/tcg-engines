---
id: 316
title: Lorcana: a deck entry or player named like a built-in ("toString") is read as a card or crashes
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 316: Lorcana: a deck entry or player named like a built-in ("toString") is read as a card or crashes
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 13 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. card-format-lookup.ts:69 (server adapter) and lorcana-cards fromDeckToCardInstances.ts:41-55 read plain objects by the given name. Quantities are not checked there. The review adds lorcana-cards/src/data/index.ts:563-670.
- **Expected:** Unknown names are unknown cards, and a bad quantity is refused.
- **Repro steps:** Validate a deck with cardId "toString"; build instances for owner "constructor"; use quantity 1.5 and -1.

## 🩺 Root Cause
- **Culprit:** the three files above.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** each repro gives the normal error and throws nothing unexpected
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a valid old card id is no longer found

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
