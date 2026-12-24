---
id: 326
title: Lorcana: an activated "choose one" ability accepts a mode with no legal card while another mode has one
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 267
bugsFound: 332
---

# 🐛 Plan 326: Lorcana: an activated "choose one" ability accepts a mode with no legal card while another mode has one
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** The Plank with only a Villain in play: activating with the banish-a-Hero mode pays 2 ink, banishes The Plank and does nothing. Found by the v0.8.4 release review.
- **Expected:** The activation is refused while another mode is legal (CR 1.7.7). With no legal mode it can be used and does nothing.
- **Repro steps:** The Plank with only a Villain in play: activate it with the banish-a-Hero mode.

## 🩺 Root Cause
- **Culprit:** `moves/abilities/activate-ability.ts` copied `choiceIndex` without checking it.
- **Why:** Plan 267 added the check to playing a card and to answering a prompt, not to activating.

## ✅ Acceptance
- **Passes when:** The Plank refuses the Hero mode and stays in play; with no legal mode it is used up and does nothing
  > accepted: 2026-12-24 The Plank refuses the Hero mode with only a Villain, and works with no legal mode
- **Passes when:** the Plank test fails on the old code and passes on the fix
  > accepted: 2026-12-24 Old code: Plank test 1 fail; fix: all pass
- **Fails if:** a mode whose "if" is false can no longer be chosen (Rivera Family Photo), or a target can be named for it (Firefly Swarm)

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Plank regression test fails on bdfd8a32b (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: 83e2a7130, 4e9956d5a, 7470e0dac: mode checked on activation; false-condition mode stays legal without a target (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: Found by an independent reviewer; the fix is self-reviewed. engine 1920 pass, 0 fail; cards 12232 pass, 0 fail; adapter 54 pass, 0 fail; types, lint and format clean (fivem, 7470e0dac) (2026-12-24)
