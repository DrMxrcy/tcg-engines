---
id: 297
title: Lorcana: targets are accepted unchecked when a prompt has no legal card
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 297: Lorcana: targets are accepted unchecked when a prompt has no legal card
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 17 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. resolve-effect.ts:931 treats an empty candidate list as "not given" and uses the wider list. :1116 skips the check of an accepted "you may" when there is no card candidate, player targets included.
- **Expected:** An empty list means no card is legal; chosen players are always checked.
- **Repro steps:** Answer a prompt with zero candidates with a card id, and a "you may" on a player with an illegal player id.

## 🩺 Root Cause
- **Culprit:** resolution/resolve-effect.ts:931-947 and :1116.
- **Why:** An empty candidate list was read as "not given", so the wider list was used.

## ✅ Acceptance
- **Passes when:** both answers are refused and declining still works
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a prompt with no legal target blocks the game

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
