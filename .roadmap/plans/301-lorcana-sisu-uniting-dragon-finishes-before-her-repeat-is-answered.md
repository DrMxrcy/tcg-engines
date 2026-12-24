---
id: 301
title: Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 301: Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 18 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. composed-effect-resolver.ts:2972-3011 queues the repeat but still reports the effect as finished, and drops the rest of the resolution and its snapshot.
- **Expected:** The effect waits for each repeat and then goes on.
- **Repro steps:** Take a matching card with Sisu, with another trigger waiting in the bag.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts repeatOnHandMatch.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the next trigger waits until the last repeat is answered
- **Passes when:** later steps of the ability still happen
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a repeat with an empty deck hangs

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
