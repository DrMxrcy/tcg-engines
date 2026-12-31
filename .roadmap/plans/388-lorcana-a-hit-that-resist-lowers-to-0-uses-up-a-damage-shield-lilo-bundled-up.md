---
id: 388
title: Lorcana: a hit that Resist lowers to 0 uses up a damage shield (Lilo - Bundled Up)
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 388: Lorcana: a hit that Resist lowers to 0 uses up a damage shield (Lilo - Bundled Up)
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Reproduced on ink/app aedd75d77: Lilo - Bundled Up with Resist +2 is dealt 2 damage (0 after Resist), then 3 damage in the same turn; she takes 1, because the first hit used up the shield. She should take 0. RAV_Kyle on the official Disney Lorcana Discord server, rules-discussion, 2026-03-02: Resist applies before her replacement effect, which is then not applied. Check shields given by other cards (Rapunzel - Ready for Adventure) and challenge damage too.
- **Expected:** Resist applies first. A hit it lowers to 0 leaves nothing to replace, so the shield stays for the next hit.
- **Repro steps:** Lilo - Bundled Up with Resist +2 is dealt 2 damage, then 3 in the same turn. She takes 1; she should take 0.

## 🩺 Root Cause
- **Culprit:** `deal-damage-effect.ts` and `finalizeChallengeDamageAmount` in `challenge-rules.ts`.
- **Why:** replacement effects ran before Resist. The order is now the one of CR 1.9.4: base damage with the effect's own "instead", prevention, Resist, then other replacement effects, for effects and challenges alike.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 damage-dealt.test.ts "a hit that Resist lowers to 0 does not use up a damage shield": Lilo by an effect and in a challenge, Rapunzel's shield: pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 the same tests fail on v0.8.10 code
- **Fails if:** a shield no longer stops a hit that is above 0 after Resist, or the preview of a challenge differs from its result.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: damage-dealt.test.ts: fails on v0.8.10, passes on the fix (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: commit d38601ffe; independent review by the verifier (sonnet): CONFIRMED (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: box: engine 2131 pass 0 fail, cards 12436 pass 0 fail, server-adapter 60/0, interaction 61/0, types 78/0; check-types, format and lint clean; 600 random real-card games: 0 faults (2026-12-31)
