---
id: 325
title: Lorcana: measure the speed and small-gap findings of the review and file only the proven ones
type: chore
version: 0.8.6
status: planned
created: 2026-12-24
---

# Plan 325: Lorcana: measure the speed and small-gap findings of the review and file only the proven ones
> Type: chore · Target: v0.8.6

## 🎯 Target Scope
- Adversarial review of 2026-12-24, finding 23 and 26 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. Seen in the code: network-state.ts:118 keeps one entry per match for good, and alter-hand.ts:150 builds every hand combination only to test that there is one. Not checked: lost reveals in normalizeNetworkView, replay seek cost, deck text matching cost, planner cache and cost pools, NaN in manual moves, and the smaller gaps of finding 26. Plan 247 already ruled that the bot keeps its full list of target combinations.

## ✅ Acceptance
- **Passes when:** each claim is recorded as proven with a number or test, or as refuted
- **Passes when:** each proven one is filed as its own bug
- **Fails if:** code changes for speed land without a before and after measurement

## 🛠️ Checklist
- [ ] Step 1: Check each claim of findings 23 and 26 and record the result in the triage note
- [ ] Step 2: File the proven ones with roadmap.py bug
- [ ] Step 3: Correct any wrong changelog or CLAUDE.md line the check confirms
