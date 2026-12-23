---
id: 224
title: Lorcana: "same name" effects compare raw names and miss two-name cards and spelling variants (One and Only)
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 224: Lorcana: "same name" effects compare raw names and miss two-name cards and spelling variants (One and Only)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** One and Only on Woody leaves "Woody & Buzz Lightyear" in play, and "HeiHei" does not match "Heihei". Reproduced 2026-12-22.
- **Expected:** Two cards share a name when any name of one matches a name of the other, as cardHasName does.
- **Repro steps:** Play One and Only choosing Woody while the opponent has Woody & Buzz Lightyear.
- **Repro test:** same-name-case-and-dual-name.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/013/actions/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/targeting/runtime/target-resolver.ts:604; also play-card-effect.ts:416,429, selection-context.ts:1644, target-analysis.ts:1600, static-ability-utils.ts:134, card-utils.ts:423
- **Why:** Raw string comparison. By trace also Sabotage, Vine Pod, Alice - Tea Alchemist, Hades - Double Dealer and Bad-Anon. Confirm against the text of CR 5.2.6.1 before the fix.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the bot, the picker and the resolver disagree on which cards match (plans 173, 181, 213).

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Add one cardsShareName helper, use it in all six places, and test each affected card.
- [ ] Step 3: Look for an official ruling on whether "Vaiana" (P2-026) counts as "Moana" for name effects and the 4-copy limit, and record the answer as a ruling; without one, change nothing and ship (.roadmap/notes/2026-12-04-bug23-moana-vaiana-not-a-bug.md)
- [ ] Step 4: Run the engine, card and adapter suites, types and lint on fivem; no new failures

## ⚖️ Rulings

- **Ruling (2026-12-23, agent):** 2026-12-23: no official source found on whether "Vaiana" (P2-026) counts as "Moana" for name effects or the 4-copy limit (two web searches over the Comprehensive Rules, tournament rules and set release notes; none mentions Vaiana). Per the plan, nothing changes: the engine keeps two different names. Ravensburger card data shares deck_building_id "moana-vaiana", which hints at one card for deck building but is not a ruling.
