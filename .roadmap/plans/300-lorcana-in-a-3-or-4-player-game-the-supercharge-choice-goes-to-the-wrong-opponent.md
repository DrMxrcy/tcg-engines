---
id: 300
title: Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 300: Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 18 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. composed-effect-resolver.ts:2737 names every other player "OPPONENT", so the seat that gained the drop is lost.
- **Expected:** The player who gets the ink drop makes the choice and gets the result.
- **Repro steps:** Three players: an effect of player one gives player three an ink drop they can replace.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts:2737-2787.
- **Why:** Every other player was named "OPPONENT", which loses the seat that gained the drop when there are several.

## ✅ Acceptance
- **Passes when:** player three gets the prompt and the card or drop, also when every opponent gains one
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 6 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 6 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** the two-player game changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 6 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 6 fail on the v0.8.4 code (24716f4c5), 7 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** RAV_Kyle, 2026-11-04: Supercharge replaces one drop of a multi-drop gain under the current rules; the next rules release changes this to all. The engine already offers all three. Owner to decide whether to follow the current rule until then.
- **Ruling (2026-12-26, owner):** Follow the rules that are in effect now: Baymax - Amped Up replaces one drop of a multi-drop gain. Switch to all drops when the next rules release takes effect. In general, the engine follows the current rules, not announced changes.
