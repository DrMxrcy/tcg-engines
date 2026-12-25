---
id: 353
title: Lorcana: a "you may choose one" prompt accepts a mode that does not exist and uses the last one
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 296
---

# 🐛 Plan 353: Lorcana: a "you may choose one" prompt accepts a mode that does not exist and uses the last one
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code (resolve-effect.ts:985, composed-effect-resolver.ts:2369). Example: Simba - Fighting Prince with choiceIndex 9. Older than v0.8.5.
- **Expected:** A mode that does not exist is refused, on its own, with the "yes" to a "you may", and sent ahead with the card.
- **Repro steps:** Play Simba - Fighting Prince and answer with choiceIndex 9.

## 🩺 Root Cause
- **Culprit:** resolve-bag.ts, resolve-effect.ts, composed-effect-resolver.ts and selection-context.ts.
- **Why:** The check ran only when the modal effect was the outer one, and the resolver then used the nearest existing mode.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 choiceIndex 9 is refused for Simba and in every form of "or" and "choose one"
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the tests fail on the old code and pass on the fix
- **Fails if:** a valid answer for a later mode in a sequence is refused.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: or-choice-input.test.ts "a mode that does not exist, sent ahead" fails on the old code. Simba itself was already refused; his test is there as cover (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit 42d1ed83f: the mode is checked with the "yes", when it is sent with the card and inside other effects (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
