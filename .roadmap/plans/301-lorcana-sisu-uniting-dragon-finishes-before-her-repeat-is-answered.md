---
id: 301
title: Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 342
---

# 🐛 Plan 301: Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 18 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. composed-effect-resolver.ts:2972-3011 queues the repeat but still reports the effect as finished, and drops the rest of the resolution and its snapshot.
- **Expected:** The effect waits for each repeat and then goes on.
- **Repro steps:** Take a matching card with Sisu, with another trigger waiting in the bag.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts repeatOnHandMatch.
- **Why:** The repeat was queued while the effect was reported as finished, so the later steps of the ability were lost. That the next trigger waits was already right on the old code; it has a test now.

## ✅ Acceptance
- **Passes when:** the next trigger waits until the last repeat is answered
  > accepted: 2026-12-24 Test in 054-sisu-uniting-dragon.test.ts passes. This part was already right on v0.8.4; the lost later steps were the bug.
- **Passes when:** later steps of the ability still happen
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a repeat with an empty deck hangs

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
