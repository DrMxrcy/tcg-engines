---
id: 418
title: Lorcana: a combatant gets credit for a banish in a challenge when Beast dies to redirected damage
type: bug
version: 0.9.0
status: planned
created: 2026-12-31
foundIn: 411
---

# 🐛 Plan 418: Lorcana: a combatant gets credit for a banish in a challenge when Beast dies to redirected damage
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.12, by reading, not reproduced and not checked against the rules: challenge.ts gives the opposing combatant the banish-in-challenge event and the gain 2 lore bonus when Beast - Selfless Protector is banished by redirected damage, though he was not in the challenge. Older than v0.8.12.
- **Expected:** the opposing combatant gets credit (the banish-in-a-challenge event, its "gains lore when it banishes another character in a challenge" bonus, and "was challenged and banished") only when the character it was in the challenge with is banished. Beast still dies, with every "when this character is banished" ability.
- **Repro steps:** challenge a character of a player who also has Beast - Selfless Protector with enough damage on him that the redirected damage banishes him, with an attacker that gains lore when it banishes another character in a challenge. On the old engine it gains the lore.

## 🩺 Root Cause
- **Culprit:** `operations/banish-lethal-challenge.ts` and `runtime-moves/moves/core/challenge.ts`
- **Why:** every character that died from challenge damage was treated as a combatant. Redirected damage can kill a character that was not one of the two.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a real combatant loses its credit, or Beast no longer leaves play or no longer triggers his own banished abilities

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
