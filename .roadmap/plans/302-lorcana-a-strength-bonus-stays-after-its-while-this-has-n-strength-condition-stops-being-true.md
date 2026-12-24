---
id: 302
title: Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 344
---

# 🐛 Plan 302: Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. rules/static-effect-registry.ts:614 only adds a bonus on the second pass; it never removes one the first pass gave from the base strength.
- **Expected:** The bonus depends on the current strength.
- **Repro steps:** Reduce a character below its printed threshold.

## 🩺 Root Cause
- **Culprit:** static-effect-registry.ts:578-665.
- **Why:** The second pass could only add bonuses, never remove one that the first pass gave from the base strength.

## ✅ Acceptance
- **Passes when:** the bonus goes and comes back with the strength
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** two characters that depend on each other never settle

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
