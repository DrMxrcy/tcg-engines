---
id: 303
title: Lorcana: a Bodyguard this attacker cannot challenge still protects the others
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 303: Lorcana: a Bodyguard this attacker cannot challenge still protects the others
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. challenge-rules.ts:636 asks whether the Bodyguard can be challenged without naming the attacker.
- **Expected:** A Bodyguard counts only if this attacker can challenge it (CR 8.3.3).
- **Repro steps:** An exerted Bodyguard with "can't be challenged by" a group the attacker belongs to, beside another exerted character.

## 🩺 Root Cause
- **Culprit:** runtime-moves/rules/challenge-rules.ts:636.
- **Why:** The rule asked whether the Bodyguard can be challenged at all, not whether this attacker can challenge it.

## ✅ Acceptance
- **Passes when:** the other character can be challenged by that attacker and not by one the restriction does not cover
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a normal Bodyguard stops protecting

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
