---
id: 83
title: Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
type: bug
version: 0.1.2
status: planned
created: 2026-12-11
---

# 🐛 Plan 83: Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Mode 2 uses put-on-bottom count "all": with two Pull the Lever! in the discard both go to the deck. Printed: "Put a Pull the Lever! card from your discard pile on the bottom of your deck to put chosen character on the bottom of their owner's deck." Probe: chore-37-probes/slice-2/c.test.ts (Wrong Lever! > probe: printed 'a Pull the Lever! card'): expected deck 4, received 5.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed Wrong Lever! 008-116/216 mode 2. CR 6.1.5.1 ("[A] to [B]"): [A] must happen for [B]. Cause: card data count "all" and selectTargets (target-resolver.ts) ignored a finite count for selector "all"/"each". Fix: card data count { upTo: 1 } (keeps an empty discard legal; the if-you-do check then skips the character move) plus selectTargets caps an automatic all/each selection at a finite count (count "all" or none still means every card). Rejected: selector "chosen" (forces a pick with one copy, breaks the empty-discard upstream test) and count 1. Census (verifier re-checked 510 selector all/each literals): only the two Wrong Lever! printings have a finite count without a reference; reference-based ones return before the cap; engine-built all-selectors use count "all" or none. Verifier (sonnet) PARTIAL: engine change correct, no other card changes; empty-discard case is covered only by the existing 116 test.
