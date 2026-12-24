---
id: 299
title: Lorcana: a "next turn" effect ends the same effect that is active this turn
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 341
---

# 🐛 Plan 299: Lorcana: a "next turn" effect ends the same effect that is active this turn
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 18 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. effects/temporary-effects.ts keeps one start and one end per key. A grant for turn 2 replaces the start of a grant for turn 1 (:400-402, :466-468). The review reports the same in the restriction, ability and player maps.
- **Expected:** Both grants count, each in its own turns.
- **Repro steps:** Give a character "can't quest" for this turn and then for its next turn, in both orders.

## 🩺 Root Cause
- **Culprit:** temporary-effects.ts, five maps; keyword grants already keep separate intervals.
- **Why:** One start and one end were stored per effect, so a grant for a later turn replaced the one that applied now.

## ✅ Acceptance
- **Passes when:** both orders work for lost keywords, classifications, abilities, restrictions and player restrictions
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 10 fail on the v0.8.4 code (24716f4c5), 18 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** an old saved game still loads
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 10 fail on the v0.8.4 code (24716f4c5), 18 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 10 fail on the v0.8.4 code (24716f4c5), 18 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** an effect lasts longer than printed

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 10 fail on the v0.8.4 code (24716f4c5), 18 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 10 fail on the v0.8.4 code (24716f4c5), 18 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Two grants of the same effect for different turns each last as printed (CR 6.1.13).
