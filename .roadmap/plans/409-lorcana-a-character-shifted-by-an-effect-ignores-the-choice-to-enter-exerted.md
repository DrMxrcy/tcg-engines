---
id: 409
title: Lorcana: a character shifted by an effect ignores the choice to enter exerted
type: bug
version: 0.8.12
status: planned
created: 2026-12-31
---

# 🐛 Plan 409: Lorcana: a character shifted by an effect ignores the choice to enter exerted
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: the Shift route in play-card-effect.ts passes only entersExerted of the effect, and its cardPlayed event has no choseExerted. Example: Mickey Mouse - Trumpeter shifts Pluto - Determined Defender onto a ready Pluto; the picker offers the choice, he stays ready. The code is the same in v0.8.10.
- **Expected:** A character with Bodyguard, or that may enter play exerted, enters exerted when its player chooses so, also when an effect shifts it (CR 8.3.2).
- **Repro steps:** Mickey Mouse - Trumpeter plays Pluto - Determined Defender onto a ready Pluto, with `enterPlayExerted: true`.

## 🩺 Root Cause
- **Culprit:** the Shift route of `play-card-effect.ts`.
- **Why:** It passed only the effect's own `entersExerted` and left the player's choice, and abilities that make a card enter exerted, out. The event did not say that the choice was made, so Merida - Wisp Conjurer did not see it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a character shifted onto an exerted one becomes ready, or a card without the option enters exerted.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
