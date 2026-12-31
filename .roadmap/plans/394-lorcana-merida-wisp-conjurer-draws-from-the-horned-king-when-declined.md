---
id: 394
title: Lorcana: Merida - Wisp Conjurer draws from The Horned King when declined
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 394: Lorcana: Merida - Wisp Conjurer draws from The Horned King when declined
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Merida - Wisp Conjurer is played from the discard through an exerted The Horned King - Merciless Master. The engine draws a card whether the player accepts or declines Focused Energy, because it only looks at whether she entered exerted. RAV_Kyle, 2026-07-22 (https://discord.com/channels/1144046303437930636/1529587279436189706): the card's own "enters" choice comes first. Yes: she enters exerted and the player draws. No: she still enters exerted because of The Horned King, and no card is drawn. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** Only the player's own choice to enter exerted earns the reward. Entering exerted because of another card does not.
- **Repro steps:** Play Merida - Wisp Conjurer (013/050) from the discard through an exerted The Horned King - Merciless Master and decline Focused Energy.

## 🩺 Root Cause
- **Culprit:** `triggered-abilities/index.ts` and `condition-evaluator.ts`: the "if you do" condition checked only whether the character entered exerted.
- **Why:** The played event did not record who caused the exerted entry. It now carries `choseExerted`, and the condition asks for it with `byChoice`. Merida (2 printings), Lord MacGuffin, Lord Macintosh and Lord Dingwall use it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Merida declined through The Horned King: enters exerted, no card drawn (050-merida-wisp-conjurer.test.ts).
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 6 tests in that file fail on v0.8.10 and pass on the fix.
- **Fails if:** a character with Bodyguard or "may enter play exerted" loses its choice on any way to play it.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 050-merida-wisp-conjurer.test.ts: 6 tests fail on v0.8.10. 8 test files on v0.8.10: 20 fail / 49 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 08541d7a4. Independent review (Sonnet, read-only): confirmed, no defect. Own spec and quality pass. Also fixed: a free play by an effect now honours the choice for "may enter play exerted" cards, not only for Bodyguard. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on the final code (same tree as ef63206ca): engine 2132 pass / 0 fail, cards 12491 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 60000), run before the last step of plan 391 was added: 20 of 20 clean. (2026-12-31)

## ⚖️ Rulings

- **Ruling (2026-12-31, agent):** Known limit, found by the release review: the Fails-if line is not met on every way to play a character. A Shift made by an effect and a card revealed by Kristoff's Lute or Dash Parr do not carry the choice to enter exerted. Both are as old as v0.8.10 and are filed for v0.8.12.
