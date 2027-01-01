---
id: 418
title: Lorcana: a combatant gets credit for a banish in a challenge when Beast dies to redirected damage
type: bug
version: 0.9.0
status: done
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
  > accepted: 2027-01-01 Beast test file: the attacker gains no lore when redirected damage banishes Beast
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2027-01-01 3 tests fail on the old engine; 23 pass on the fix
- **Fails if:** a real combatant loses its credit, or Beast no longer leaves play or no longer triggers his own banished abilities

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Reproduction with real cards: fails on the old engine (2027-01-01)
- [x] Step 2: Apply the fix
  > evidence: Credit limited to the two characters in the challenge; mutual banish, locations and Beast as a combatant keep their behaviour (independent verifier: confirmed) (2027-01-01)
- [x] Step 3: Verify suite is green
  > evidence: Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. (2027-01-01)

## 📊 Result (2027-01-01)
Commits cd818234f and 0d8ffa78a. Only the two characters in the challenge give or get credit (CR 4.6.2). Beast still dies and his own banished abilities still trigger. Ruling in `.roadmap/notes/rulings.md`.
