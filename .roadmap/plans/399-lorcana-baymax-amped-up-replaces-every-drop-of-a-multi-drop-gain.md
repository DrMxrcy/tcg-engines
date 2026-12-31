---
id: 399
title: Lorcana: Baymax - Amped Up replaces every drop of a multi-drop gain
type: bug
version: 0.8.11
status: done
created: 2026-12-26
---

# 🐛 Plan 399: Lorcana: Baymax - Amped Up replaces every drop of a multi-drop gain
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Higitus Figitus gives 3 ink drops and the engine offers Supercharge once for each drop, so all 3 can be replaced. RAV_Kyle, 2026-11-04 (message 1567646696606011594 on the official Discord; question: https://discord.com/channels/1144046303437930636/1561775028058460191): under the current rules it replaces one drop of a multi-drop gain, so the player gets 1 card from the deck in the inkwell and 2 drops. CR 6.5.5 and 6.5.8: one chance per event, also with two copies of Baymax. Expected: one offer per gain, whatever its size; declining it gives all the drops. The test "offers a separate replacement for every drop of a three-drop gain" in 158-baymax-amped-up.test.ts pins the wrong result and has to change; also check the "last deck card" test next to it. Ravensburger will change this to all drops in the next rules release: change it back only when that release is in effect.
- **Expected:** One offer for each gain. Accepting puts 1 card in the inkwell and gives the other drops; declining gives all of them.
- **Repro steps:** Play Higitus Figitus (3 ink drops) with Baymax - Amped Up in play.

## 🩺 Root Cause
- **Culprit:** `composed-effect-resolver.ts`: a gain of several drops was split into gains of one.
- **Why:** Each part was treated as its own event with its own chance to replace, against CR 6.5.5 and 6.5.8.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Higitus Figitus gives one offer: 1 card in the inkwell and 2 drops, or 3 drops (158-baymax-amped-up.test.ts).
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 4 tests in that file fail on v0.8.10 and pass on the fix.
- **Fails if:** a gain of one drop, or a gain by several players, works differently from before.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 158-baymax-amped-up.test.ts: 4 tests fail on v0.8.10. 8 test files on v0.8.10: 20 fail / 49 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 100b95740. Independent review (Sonnet, read-only): confirmed, no defect. Own spec and quality pass. The test that pinned three offers was changed, as the plan says. Change back when the next rules release is in effect. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on the final code (same tree as ef63206ca): engine 2132 pass / 0 fail, cards 12491 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 60000), run before the last step of plan 391 was added: 20 of 20 clean. (2026-12-31)

## ⚖️ Rulings

- **Ruling (2026-12-26, owner):** Follow the rules that are in effect now: Baymax - Amped Up replaces one drop of a multi-drop gain. Switch to all drops when the next rules release takes effect. In general, the engine follows the current rules, not announced changes.
