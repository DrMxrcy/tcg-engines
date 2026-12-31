---
id: 398
title: Lorcana: Retro Evolution Device plays nothing when the banish is replaced
type: bug
version: 0.8.11
status: done
created: 2026-12-26
---

# 🐛 Plan 398: Lorcana: Retro Evolution Device plays nothing when the banish is replaced
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Retro Evolution Device banishes Mickey Mouse & Minnie Mouse - Adventuring Duo as its cost. They go to the inkwell instead, and the engine then plays no character (probe on ink/app aedd75d77: character of cost 9 in hand stays in hand). RAV_Kyle confirmed on the Weekly Lorecast of 2026-07-09 that the cost is still paid (reported by a moderator the next day, https://discord.com/channels/1144046303437930636/1144376277164367952/1525141835318825044; GooglyGlimmers says the same about replaced costs in general, https://discord.com/channels/1144046303437930636/1526588408418271253). The recording is no longer online. "The banished character" should mean the character used for the cost, so cost 7 allows up to 9; moderators call that the likely intent and a viewer reports the dev team saying "it works" (https://discord.com/channels/1144046303437930636/1144376277164367952/1525151356367667382), but this part is not official. Only costs work this way: a replaced banish inside an effect ("if you do", "[A] to [B]") still stops the second part. Check other activated abilities with a banish cost, such as Shere Khan - Fierce and Furious with the replacement from Rapunzel - Ready for Adventure.
- **Expected:** The cost is paid although the banished character goes to the inkwell, so a character with cost up to 2 more can be played.
- **Repro steps:** Banish Mickey Mouse & Minnie Mouse - Adventuring Duo with Retro Evolution Device, with a character of cost 9 in hand.

## 🩺 Root Cause
- **Culprit:** `banish-effect.ts`: a banish that was replaced counted as not done.
- **Why:** The device's cost is written as an effect, and an effect that is replaced stops the rest. `paysCost` marks a banish that is a cost.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 The cost 9 character is played (100-retro-evolution-device.test.ts).
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 The new tests in that file fail on v0.8.10 and pass on the fix (3 together with plan 396).
- **Fails if:** a replaced banish inside an effect ("if you do") lets the second part happen.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 100-retro-evolution-device.test.ts: 3 tests fail on v0.8.10, together with plan 396. 8 test files on v0.8.10: 20 fail / 49 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: c5f6804cd. Independent review (Sonnet, read-only): confirmed, no defect. Own spec and quality pass. Shere Khan - Fierce and Furious was already right; a guard test was added and also passes on v0.8.10. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on the final code (same tree as ef63206ca): engine 2132 pass / 0 fail, cards 12491 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 60000), run before the last step of plan 391 was added: 20 of 20 clean. (2026-12-31)
