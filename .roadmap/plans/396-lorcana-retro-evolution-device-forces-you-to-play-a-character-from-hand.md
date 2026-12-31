---
id: 396
title: Lorcana: Retro Evolution Device forces you to play a character from hand
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 396: Lorcana: Retro Evolution Device forces you to play a character from hand
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** With a character in hand that could be played, activating Retro Evolution Device without naming one is refused (EFFECT_SELECTIONS_INVALID). Moderators say the player may play nothing, because the hand is a private zone (https://discord.com/channels/1144046303437930636/1530034200747442397, 2026-07-24). Bibbidi Bobbidi Boo already works that way in the engine. The refusal also tells the client that a playable card exists. The staff has the general "fail to find in hand" rule under review (https://discord.com/channels/1144046303437930636/1549528072020168887), so keep both cards the same. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** The player may activate the device and play nothing. A missing banish is still refused.
- **Repro steps:** Activate Retro Evolution Device (011/100) with a playable character in hand and name only the character to banish.

## 🩺 Root Cause
- **Culprit:** `target-analysis.ts` and `selection-context.ts`: the card to play was a required choice.
- **Why:** The prompt never allowed "none" for a private zone. It does now when the cost depends on the chosen card. The plan said Bibbidi Bobbidi Boo already worked this way; it did not, and is fixed too.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Playing nothing is accepted for both cards (100-retro-evolution-device.test.ts, 096-bibbidi-bobbidi-boo.test.ts).
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 The new tests fail on v0.8.10 and pass on the fix (Retro Evolution Device 3 together with plan 398, Bibbidi Bobbidi Boo 1).
- **Fails if:** the device can be activated without a character to banish, or other plays from hand change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Tests for both cards fail on v0.8.10. 8 test files on v0.8.10: 20 fail / 49 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: c5f6804cd. Independent review (Sonnet, read-only): confirmed, no defect. It found one wrong code comment, corrected. Own spec and quality pass. Other required plays from hand are unchanged while the general rule is under review. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on the final code (same tree as ef63206ca): engine 2132 pass / 0 fail, cards 12491 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 60000), run before the last step of plan 391 was added: 20 of 20 clean. (2026-12-31)

## ⚖️ Rulings

- **Ruling (2026-12-31, agent):** Release review: declining with an empty list, as the interaction view and the simulator do, was refused. Fixed in 383f05f83 with a test for both cards that fails without the fix. The reviewer (a different model) confirmed the fix by reading.
