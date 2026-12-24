---
id: 307
title: Lorcana: "for each" repeats keep the first target when the target is written another way
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 307: Lorcana: "for each" repeats keep the first target when the target is written another way
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. composed-effect-resolver.ts:3979 sees only selector "chosen", not "CHOSEN_" names or a target inside a wrapped effect. :2523 also drops the source ability of the repeat.
- **Expected:** Every repeat asks for its own target.
- **Repro steps:** List the cards with "for each" and such a target first; use each as a case.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts:2518-2538 and :3979 (58c9e6ad6).
- **Why:** Only the written form with a "chosen" selector was recognised, not a target written by name or inside another effect.

## ✅ Acceptance
- **Passes when:** every card found asks once per repeat
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 5 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 5 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** "for each" on one fixed target starts to ask again

## 🛠️ Checklist
- [x] Step 1: Find the printed cards this reaches; if there are none, record that and keep only the guard
  > evidence: Corrected on 2026-12-24 by the release review: all 3376 cards were checked and 13 for-each effects found. The change alters none of them, so no printed card is affected and the fix is a guard for new cards. The earlier list of 17 cards was a text search and was wrong. (2026-12-24)
  > evidence: rg over the card files: 17 cards combine a for-each with a chosen target, for example Royal Tantrum and Light the Fuse (2026-12-24)
- [x] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 5 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Apply the fix
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 5 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
