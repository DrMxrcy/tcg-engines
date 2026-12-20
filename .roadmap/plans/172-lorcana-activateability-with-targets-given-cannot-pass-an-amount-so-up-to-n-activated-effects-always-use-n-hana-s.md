---
id: 172
title: Lorcana: activateAbility with targets given cannot pass an amount, so "up to N" activated effects always use N (Hana's Inkcaster, Rapunzel - Sunshine, Miracle Candle)
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 172: Lorcana: activateAbility with targets given cannot pass an amount, so "up to N" activated effects always use N (Hana's Inkcaster, Rapunzel - Sunshine, Miracle Candle)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-140 lane: choosing fewer works only when the target is picked at resolution; ActivateAbilityExecutionOptions has no amount (lorcana-engine-base.ts, runtime-move-params.ts, activate-ability.ts). Public API change.
- **Expected:** activateAbility accepts an amount with targets so "up to N" abilities (Hana's Inkcaster, Rapunzel - Sunshine) can remove fewer than N when the target is chosen at activation.
- **Repro steps:** Activate Hana's Inkcaster with targets and amount 1 on a character with 3 damage.

## 🩺 Root Cause
- **Culprit:** activate-ability.ts dropped ctx.args.amount
- **Why:** the move params had no amount, so resolutionInput.amount was never set

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Hana's and Rapunzel remove the chosen amount; 1.5, strings and negatives rejected; exact amounts ignore it
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 4 fail (+2 rework), after 23 pass
- **Fails if:** exact-amount abilities become reducible or amounts above N are honored

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 4 tests before: Expected 2 Received 1, Expected 3 Received 1, negative accepted (9 pass 4 fail); ink/app 2b4a7811f (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: additive amount?: number on activateAbility params and ActivateAbilityExecutionOptions; validated as a non-negative integer; aggregate remove-damage honors a chosen amount only when up to, capped at N (found: I'm Never Not by Your Side removed 6 of max 4 with amount 10, also via playCard); lane executor; verifier (sonnet) PARTIAL -> fixed (2c7766129) -> parent self-review of the rework (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app d8d5795a7 (batch: 136,172,141,173,179): engine 1679 pass / 1 fail (baseline; LORCANA_STATIC_REGISTRY_VERIFY=1 also 1679/1); cards 11615 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
