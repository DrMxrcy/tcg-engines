---
id: 398
title: Lorcana: Retro Evolution Device plays nothing when the banish is replaced
type: bug
version: 0.8.11
status: planned
created: 2026-12-26
---

# 🐛 Plan 398: Lorcana: Retro Evolution Device plays nothing when the banish is replaced
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Retro Evolution Device banishes Mickey Mouse & Minnie Mouse - Adventuring Duo as its cost. They go to the inkwell instead, and the engine then plays no character (probe on ink/app aedd75d77: character of cost 9 in hand stays in hand). RAV_Kyle confirmed on the Weekly Lorecast of 2026-07-09 that the cost is still paid (reported by a moderator the next day, https://discord.com/channels/1144046303437930636/1144376277164367952/1525141835318825044; GooglyGlimmers says the same about replaced costs in general, https://discord.com/channels/1144046303437930636/1526588408418271253). The recording is no longer online. "The banished character" should mean the character used for the cost, so cost 7 allows up to 9; moderators call that the likely intent and a viewer reports the dev team saying "it works" (https://discord.com/channels/1144046303437930636/1144376277164367952/1525151356367667382), but this part is not official. Only costs work this way: a replaced banish inside an effect ("if you do", "[A] to [B]") still stops the second part. Check other activated abilities with a banish cost, such as Shere Khan - Fierce and Furious with the replacement from Rapunzel - Ready for Adventure.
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
