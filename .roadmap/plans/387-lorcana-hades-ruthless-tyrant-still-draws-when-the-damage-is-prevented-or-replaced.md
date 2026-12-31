---
id: 387
title: Lorcana: Hades - Ruthless Tyrant still draws when the damage is prevented or replaced
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 387: Lorcana: Hades - Ruthless Tyrant still draws when the damage is prevented or replaced
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Found while checking ruling 336 on the official Discord server. "Deal damage to draw" (Hades - Ruthless Tyrant, Scar - Heartless Hunter) and the same pattern on other cards give the second part when the damage can't be dealt (Hercules - Mighty Leader) or is replaced (Rapunzel - Ready for Adventure). CR 6.1.5.1 and 6.5.4: then the second part does not happen. Damage lowered to 0 by Resist still counts as dealt (CR 1.9.5). 048-hades-ruthless-tyrant.test.ts pins the wrong result.
- **Expected:** "Deal damage to do B" does B only when the damage is dealt. Damage that Resist lowers to 0 is dealt. Damage that is prevented or replaced is not, except when Beast - Selfless Protector takes it: his official card note has Teeth and Ambitions go on.
- **Repro steps:** Quest with Hades - Ruthless Tyrant and deal the 2 damage to an unchallenged Hercules - Mighty Leader. Two cards are drawn although no damage was dealt. All cards with this wording: `damage-dealt.test.ts`.

## 🩺 Root Cause
- **Culprit:** the sequence step in `composed-effect-resolver.ts`, and ten card definitions written as two independent steps.
- **Why:** the steps of a sequence ran one after another whatever the first one did. Sequences printed as "[A] to [B]" now carry `sequential: true` and stop when A was not performed (CR 6.1.5.1). A redirect to Beast now turns the event into put damage, so a shield against dealt damage leaves it alone.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 damage-dealt.test.ts covers Hades (both), Scar, Teeth and Ambitions, both Medusas, Mother Gothel, Sugar Rush and John Silver against Hercules, a shield, Beast, Resist and plain damage: 59 pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 damage-dealt.test.ts on v0.8.10 code: 27 fail, 32 pass; on the fix 59 pass
- **Fails if:** a sequence without "to" stops early, or an "if you do" card changes its answer for damage that was dealt.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: damage-dealt.test.ts: 27 fail on v0.8.10 (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: commits d38601ffe and 5cb5c95df; independent review by the verifier (sonnet) found three missed card files (Medusa - Diamond Lover, Mother Gothel and her enchanted printing) and Beast holding a shield, all fixed in 5cb5c95df with tests (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: box: engine 2131 pass 0 fail, cards 12436 pass 0 fail, server-adapter 60/0, interaction 61/0, types 78/0; check-types, format and lint clean; 600 random real-card games on d38601ffe: 0 faults (2026-12-31)
