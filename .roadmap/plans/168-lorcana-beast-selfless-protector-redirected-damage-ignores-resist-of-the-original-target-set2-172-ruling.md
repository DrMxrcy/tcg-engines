---
id: 168
title: Lorcana: Beast - Selfless Protector redirected damage ignores Resist of the original target (set2-172 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 168: Lorcana: Beast - Selfless Protector redirected damage ignores Resist of the original target (set2-172 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling example with The Prince's Resist +1: damage is reduced before Beast takes it. Engine puts 2 on Beast; Flounder still takes 2. Skipped test: 002/characters/172-beast-selfless-protector.test.ts:121 (found in CHORE-121)
- **Expected:** Teeth and Ambitions on The Prince with Beast - Selfless Protector: 1 damage on Beast (The Prince's Resist applies first), 2 on Flounder (set2-172 ruling).
- **Repro steps:** Beast and The Prince (Resist +1) in play; play Teeth and Ambitions choosing The Prince.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver deal-damage handler and deal-damage-effect.ts: redirected damage reduced by the final target's Resist
- **Why:** the redirect happened before Resist, so the original target's Resist was never used and Beast's own was

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Beast 1 damage, The Prince 0, Flounder banished
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 9 pass (Beast, Teeth and Ambitions, The Prince)
- **Fails if:** damage that is not redirected changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: ruling test before: Expected 1 Received 2 (3 pass 1 fail); ink/app b54887956 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: redirectedDamage list: reduced by the original target's Resist (unless ignoreResist), then put on Beast as counters (CR 8.8.1, 8.8.3); lane executor; verifier (sonnet) PARTIAL: effect path correct, challenge path open -> filed and fixed as BUG-178 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app b5a63f6d8 (batch: 175,168,164): engine 1678 pass / 1 fail (baseline); cards 11591 pass / 7 fail (generate-legacy-card-map, baseline); check-types engine/cards 0 errors (2026-12-20)
