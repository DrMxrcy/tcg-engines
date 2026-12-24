---
id: 295
title: Lorcana: the check on which card an effect may play can be skipped
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 295: Lorcana: the check on which card an effect may play can be skipped
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 17 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. play-card-effect.ts:672 accepts everything when the effect targets a player (The Return of Hercules). activate-ability.ts:1204 skips the check when any costs entry is sent, even an unknown one. No call from playCard was found.
- **Expected:** A card the effect cannot play is refused before costs are paid.
- **Repro steps:** The Return of Hercules with an illegal card; an ability sent with an unknown costs key; a song or action that plays an illegal card.

## 🩺 Root Cause
- **Culprit:** play-card-effect.ts:662-675, activate-ability.ts:1204-1209, play-card.ts validate.
- **Why:** An effect that also targets a player accepted every card, and any entry in the costs switched the check off, also an unknown one.

## ✅ Acceptance
- **Passes when:** the three repro moves are refused with the state unchanged
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 25 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** unknown costs keys are refused
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 25 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 25 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** an ability with a real chosen cost is refused (Vine Pod)

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 25 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 25 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
