---
id: 186
title: Lorcana: damage redirected to Beast - Selfless Protector checks damage restrictions on different cards in challenges and effects
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 186: Lorcana: damage redirected to Beast - Selfless Protector checks damage restrictions on different cards in challenges and effects
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review: the challenge path (BUG-178) checks cant-be-dealt-damage / takes-no-damage-from-challenges on the original target only; the effect path (deal-damage-effect.ts ~110-127) checks the final target (Beast) even for put counters. Settle from the rules which card the restriction applies to, then make both paths agree.
- **Expected:** A "can't be dealt damage" restriction applies to the card that would be dealt the damage: a protected original target stops the redirect; Beast's own restriction does not stop put counters (CR 1.9.1.2, 6.5.3). Challenge and effect paths agree.
- **Repro steps:** Beast next to a protected ally (and a protected Beast next to an ally), dealt damage by a challenge and by Fire the Cannons!

## 🩺 Root Cause
- **Culprit:** challenge.ts checked Beast's restriction on redirected counters; deal-damage-effect.ts checked the final target and ignored the original
- **Why:** restrictions were read from the wrong card on each path

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 both paths agree for a protected Beast and a protected ally
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 3 fail, after 12 pass
- **Fails if:** non-redirected damage or Resist handling changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 5 new tests, 3 failing before (Expected 3 Received 0; Expected 2 Received 0; Expected 0 Received 2); ink/app 863a98010 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: isDealtDamagePrevented on the original target, put counters exempt; lane executor (rules from CR 1.9.1.2, 6.5.3); verifier (sonnet) PARTIAL, low only: 2 tests are guards, preview lethal on original defender pre-existing; put-damage events never redirected (checked) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 863a98010 (batch: 131,149,150,162,186): engine 1688 pass / 1 fail (baseline); cards 11625 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
