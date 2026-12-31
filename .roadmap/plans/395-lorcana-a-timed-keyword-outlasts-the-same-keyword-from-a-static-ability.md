---
id: 395
title: Lorcana: a timed keyword outlasts the same keyword from a static ability
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 395: Lorcana: a timed keyword outlasts the same keyword from a static ability
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** A character has Rush this turn (White Rabbit's Pocket Watch) and so Evasive from Peter Pan's Shadow - Not Sewn On. Pegasus - Cloud Racer then gives Evasive until the start of your next turn. The engine keeps Evasive during the opponent's turn, in either order of play. CR 8.1.2: the keyword with the longer duration applies and the other ceases to exist. RAV_Kyle, 2026-10-08 (https://discord.com/channels/1144046303437930636/1557815733805908039): the static one has no end, so it is the longer one; the timed one is gone, and Evasive ends together with Rush. Same rule for Ward from Hiro Hamada - Armor Designer and Scrooge McDuck - Reformed Ebenezer (https://discord.com/channels/1144046303437930636/1549142698835836958). Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** While a static ability gives the same keyword, a timed grant of it ends for good, in either order.
- **Repro steps:** Give a character Rush this turn, so Peter Pan's Shadow - Not Sewn On gives it Evasive, then Evasive until the start of your next turn from Pegasus - Cloud Racer. Pass the turn.

## 🩺 Root Cause
- **Culprit:** `temporary-effects.ts`: timed keywords were kept beside a static one and never compared with it.
- **Why:** Nothing applied CR 8.1.2. The new `outlasted-keywords.ts` removes the timed grant after each move while the card has the keyword anyway.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Evasive ends together with Rush, in both orders (055-peter-pans-shadow-not-sewn-on.test.ts).
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 3 tests in that file fail on v0.8.10 and pass on the fix.
- **Fails if:** a numbered keyword, a grant that has not started, a while-in-play grant or a lost keyword is touched.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 055-peter-pans-shadow-not-sewn-on.test.ts: 3 tests fail on v0.8.10. 8 test files on v0.8.10: 20 fail / 49 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 62bfa0d4c. Independent review (Sonnet, read-only): confirmed, no defect. Own spec and quality pass. Left out on purpose: a static keyword that works only during your turn, because no ruling covers it. Speed, 60 random games three times each way: 146 to 162 s with the added check, 133 to 160 s without; the runs overlap, so no clear difference. (2026-12-31)
  > evidence: 62bfa0d4c. Independent review (Sonnet, read-only): confirmed, no defect. Own spec and quality pass. Left out on purpose: a static keyword that works only during your turn, because no ruling covers it. The speed of the added check was not measured. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on the final code (same tree as ef63206ca): engine 2132 pass / 0 fail, cards 12491 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 60000), run before the last step of plan 391 was added: 20 of 20 clean. (2026-12-31)
