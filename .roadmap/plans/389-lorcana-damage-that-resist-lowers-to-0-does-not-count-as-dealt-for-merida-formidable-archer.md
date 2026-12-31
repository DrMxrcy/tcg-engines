---
id: 389
title: Lorcana: damage that Resist lowers to 0 does not count as dealt for Merida - Formidable Archer
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 389: Lorcana: damage that Resist lowers to 0 does not count as dealt for Merida - Formidable Archer
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Reproduced on ink/app aedd75d77: an action deals 1 damage to an opposing character with Resist +1 while Merida - Formidable Archer is in play; the character ends with 0 damage, so Steady Aim did not trigger. CR 1.9.5 (rules 2.2.0) says the damage is still dealt and gives this very card as its example. applyDamage in deal-damage-effect.ts stops before the event when the damage is 0, and a test in 191-merida-formidable-archer.test.ts pins the wrong result. Check the other cards that trigger on dealing damage; 'is dealt damage' and 'takes damage' triggers must stay as they are unless the rules say otherwise.
- **Expected:** Damage that Resist lowers to 0 is still dealt (CR 1.9.5): "whenever ... deals damage" triggers. The character takes no damage, so "is dealt damage" and "takes damage" abilities stay quiet.
- **Repro steps:** With Merida - Formidable Archer in play, an action deals 1 damage to an opposing character with Resist +1. Steady Aim should deal 2 (1 after Resist); nothing happened.

## 🩺 Root Cause
- **Culprit:** `applyDamage` in `deal-damage-effect.ts` and `applyChallengeDamage` in `operations/damage.ts`.
- **Why:** both returned before the event when the final damage was 0. A hit now records whether it was dealt apart from how much was dealt, and only the "deals damage" event is sent for 0.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 damage-dealt.test.ts (Merida, Mulan, Wasabi) and 126-lady-tremaine-scornful-snob.test.ts pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 the same cases fail on v0.8.10 code; the test in 191-merida-formidable-archer.test.ts that pinned the wrong result is gone
- **Fails if:** a "takes damage" ability triggers for 0 damage, or prevented or redirected damage triggers "deals damage".

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: damage-dealt.test.ts: fails on v0.8.10, passes on the fix (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: commit d38601ffe; independent review by the verifier (sonnet): CONFIRMED. Mulan - Elite Archer and Namaari - Heir of Fang now ask for targets for 0 damage after such a challenge, which fits the rule (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: box: engine 2131 pass 0 fail, cards 12436 pass 0 fail, server-adapter 60/0, interaction 61/0, types 78/0; check-types, format and lint clean; 600 random real-card games: 0 faults (2026-12-31)
