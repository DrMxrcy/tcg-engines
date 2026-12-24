---
id: 305
title: Lorcana: Merlin's Wand discounts every card when no name was chosen
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 305: Lorcana: Merlin's Wand discounts every card when no name was chosen
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. cost-reduction-effect.ts:124-160 stores the discount with no name when the chosen-card name list is empty, and a discount with no name fits any card.
- **Expected:** No chosen name, no discount.
- **Repro steps:** Resolve the wand so that no card name is found, then price another card.

## 🩺 Root Cause
- **Culprit:** action-effects/cost-reduction-effect.ts:124-160 (059163204).
- **Why:** The discount was stored without a name when no card was revealed, and a discount without a name fits every card.

## ✅ Acceptance
- **Passes when:** no discount is stored in that case and plan 257 keeps working
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 24 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 24 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a discount that is meant for any card is lost

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 24 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 24 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
