---
id: 316
title: Lorcana: a deck entry or player named like a built-in ("toString") is read as a card or crashes
type: bug
version: 0.8.5
status: done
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
- **Why:** Plain objects were read by a given name, so names every object inherits counted as cards, and quantities were not checked.

## ✅ Acceptance
- **Passes when:** each repro gives the normal error and throws nothing unexpected
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a valid old card id is no longer found

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
