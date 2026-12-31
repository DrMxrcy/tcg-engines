---
id: 392
title: Lorcana: "Do You Want to Build a Snowman?" refuses NO! with no characters
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 392: Lorcana: "Do You Want to Build a Snowman?" refuses NO! with no characters
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** The opponent has no characters in play and answers NO!. The engine marks that option illegal and returns INVALID_RESOLVE_EFFECT_CHOICE_INDEX, so the opponent is forced to say YES!. Moderators say NO! is always allowed (https://discord.com/channels/1144046303437930636/1144376277164367952/1477779903423185037 and 1463457589529415792 in the same channel; also in the unofficial Winterspell set notes). Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** The opponent may always answer NO!.
- **Repro steps:** Play Do You Want to Build a Snowman? while the opponent has no characters; the opponent answers NO!.

## 🩺 Root Cause
- **Culprit:** `selection-context.ts` and `getLegalChoiceOptionIndices`: an answer whose effect can do nothing is dropped from the list.
- **Why:** The two options are an answer to a question, not modes to carry out. `ChoiceEffect.anyAnswer` marks them.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Focused tests: 63 pass / 0 fail.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 2 new tests fail on v0.8.10 and pass on the fix.
- **Fails if:** another "choose one" card offers a mode that can't be done.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 new tests in the card's test file fail on v0.8.10, 3 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 9ffe00182. Self-reviewed (spec and quality passes). The old test in illegal-answers.test.ts that expected the refusal is removed. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on 41113fcc4: engine 2132 pass / 0 fail, cards 12462 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 50000): 19 of 20 runs clean; the one stuck game (50039, Dig a Little Deeper) also gets stuck on v0.8.10 and is filed and fixed as plan 407. (2026-12-31)
