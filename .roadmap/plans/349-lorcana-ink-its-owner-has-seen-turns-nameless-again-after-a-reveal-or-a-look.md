---
id: 349
title: Lorcana: ink its owner has seen turns nameless again after a reveal or a look
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 330
---

# 🐛 Plan 349: Lorcana: ink its owner has seen turns nameless again after a reveal or a look
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review. The mark for unseen ink stays when the card is revealed on its way into the inkwell, or when Pongo, Hades or Minnie Mouse shows the inkwell. After the next move the owner no longer sees which card it is.
- **Expected:** The owner keeps seeing which card it is, once it was revealed or looked at.
- **Repro steps:** Put the top card of your deck into your inkwell, look at your inkwell with a card, and make a few moves until the look has ended.

## 🩺 Root Cause
- **Culprit:** resolution/action-effects/reveal-inkwell-effect.ts and reveal-and-route-effect.ts.
- **Why:** neither effect cleared the mark for unseen ink. The test of plan 330 looked while the reveal was still open.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test on fivem at ink/app 3682057ca: the facedown ink tests pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 facedown-ink-visibility.test.ts: 3 fail at e78bcd69e, 0 fail at 3682057ca
- **Fails if:** another player sees which card it is

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: facedown-ink-visibility.test.ts: 3 fail at e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: the facedown ink tests pass at 3682057ca (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail. Reviewed by an independent verifier (different model), no regression found. (2026-12-24)
